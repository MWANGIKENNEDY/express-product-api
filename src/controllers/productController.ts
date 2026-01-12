import { Request, Response, NextFunction } from 'express';
import { ProductModel } from '../models/Product';

// Extend Request interface to include user property
interface AuthenticatedRequest extends Request {
  user?: {
    _id: string;
    name: string;
    email: string;
  };
}

// Interface for query parameters
interface ProductQuery {
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  minPrice?: string;
  maxPrice?: string;
  user?: string;
  page?: string;
  limit?: string;
}

export const getAllProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minPrice,
      maxPrice,
      user,
      page = '1',
      limit = '10'
    } = req.query as ProductQuery;

    // Build search query
    const query: any = {};

    // Text search across name and description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Price range filtering
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Filter by user
    if (user) {
      query.user = user;
    }

    // Build sort object
    const sortObj: any = {};
    const validSortFields = ['name', 'price', 'createdAt', 'updatedAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    sortObj[sortField] = sortDirection;

    // Pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit))); // Max 50 items per page
    const skip = (pageNum - 1) * limitNum;

    // Execute query with pagination
    const [products, totalCount] = await Promise.all([
      ProductModel.find(query)
        .populate('user', 'name email')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      ProductModel.countDocuments(query)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      count: products.length,
      totalCount,
      pagination: {
        currentPage: pageNum,
        totalPages,
        hasNextPage,
        hasPrevPage,
        limit: limitNum
      },
      filters: {
        search: search || null,
        sortBy: sortField,
        sortOrder,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
        user: user || null
      },
      products
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await ProductModel.findById(req.params.id)
      .populate('user', 'name email');
    
    if (!product) {
      return res.status(404).json({ 
        success: false,
        error: 'Product not found' 
      });
    }
    
    res.json({ 
      success: true,
      product 
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, price } = req.body;
    
    // Validation
    if (!name || !description || price === undefined) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required fields: name, description, and price are required' 
      });
    }

    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required to create products'
      });
    }

    // Create product with user association
    const product = new ProductModel({ 
      name, 
      description, 
      price,
      user: req.user._id
    });
    
    await product.save();
    
    // Populate user info before sending response
    await product.populate('user', 'name email');
    
    res.status(201).json({ 
      success: true,
      message: 'Product created successfully',
      product 
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, price } = req.body;
    
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required to update products'
      });
    }

    // Find the product first
    const product = await ProductModel.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ 
        success: false,
        error: 'Product not found' 
      });
    }

    // Check if the user owns this product
    if (product.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You can only update your own products'
      });
    }
    
    // Update the product
    const updatedProduct = await ProductModel.findByIdAndUpdate(
      req.params.id,
      { ...(name && { name }), ...(description && { description }), ...(price !== undefined && { price }) },
      { new: true, runValidators: true }
    ).populate('user', 'name email');
    
    res.json({ 
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct 
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required to delete products'
      });
    }

    // Find the product first
    const product = await ProductModel.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ 
        success: false,
        error: 'Product not found' 
      });
    }

    // Check if the user owns this product
    if (product.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You can only delete your own products'
      });
    }
    
    await ProductModel.findByIdAndDelete(req.params.id);
    
    res.json({ 
      success: true,
      message: 'Product deleted successfully' 
    });
  } catch (error) {
    next(error);
  }
};

// Get products by current user with search and sorting
export const getMyProducts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const {
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minPrice,
      maxPrice,
      page = '1',
      limit = '10'
    } = req.query as ProductQuery;

    // Build search query for user's products
    const query: any = { user: req.user._id };

    // Text search across name and description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Price range filtering
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Build sort object
    const sortObj: any = {};
    const validSortFields = ['name', 'price', 'createdAt', 'updatedAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    sortObj[sortField] = sortDirection;

    // Pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [products, totalCount] = await Promise.all([
      ProductModel.find(query)
        .populate('user', 'name email')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      ProductModel.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalCount / limitNum);

    res.json({ 
      success: true,
      count: products.length,
      totalCount,
      pagination: {
        currentPage: pageNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
        limit: limitNum
      },
      filters: {
        search: search || null,
        sortBy: sortField,
        sortOrder,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null
      },
      products 
    });
  } catch (error) {
    next(error);
  }
};

// Get products by specific user (public) with search and sorting
export const getProductsByUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const {
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minPrice,
      maxPrice,
      page = '1',
      limit = '10'
    } = req.query as ProductQuery;

    // Build search query for specific user's products
    const query: any = { user: userId };

    // Text search across name and description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Price range filtering
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Build sort object
    const sortObj: any = {};
    const validSortFields = ['name', 'price', 'createdAt', 'updatedAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    sortObj[sortField] = sortDirection;

    // Pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [products, totalCount] = await Promise.all([
      ProductModel.find(query)
        .populate('user', 'name email')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      ProductModel.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalCount / limitNum);
    
    res.json({ 
      success: true,
      count: products.length,
      totalCount,
      pagination: {
        currentPage: pageNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
        limit: limitNum
      },
      filters: {
        search: search || null,
        sortBy: sortField,
        sortOrder,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
        userId
      },
      products 
    });
  } catch (error) {
    next(error);
  }
};

// Advanced search endpoint with more features
export const searchProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      q, // General search query
      name,
      description,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      minPrice,
      maxPrice,
      user,
      page = '1',
      limit = '10'
    } = req.query as any;

    // Build advanced search query
    const query: any = {};

    // General text search
    if (q) {
      query.$text = { $search: q };
    }

    // Specific field searches
    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }

    if (description) {
      query.description = { $regex: description, $options: 'i' };
    }

    // Price range filtering
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Filter by user
    if (user) {
      query.user = user;
    }

    // Build sort object
    const sortObj: any = {};
    const validSortFields = ['name', 'price', 'createdAt', 'updatedAt', 'score'];
    let sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    // If text search is used, sort by relevance score by default
    if (q && sortBy === 'createdAt') {
      sortObj.score = { $meta: 'textScore' };
    } else {
      sortObj[sortField] = sortDirection;
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [products, totalCount] = await Promise.all([
      ProductModel.find(query, q ? { score: { $meta: 'textScore' } } : {})
        .populate('user', 'name email')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      ProductModel.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalCount / limitNum);

    res.json({
      success: true,
      count: products.length,
      totalCount,
      pagination: {
        currentPage: pageNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
        limit: limitNum
      },
      filters: {
        generalSearch: q || null,
        name: name || null,
        description: description || null,
        sortBy: sortField,
        sortOrder,
        minPrice: minPrice ? parseFloat(minPrice) : null,
        maxPrice: maxPrice ? parseFloat(maxPrice) : null,
        user: user || null
      },
      products
    });
  } catch (error) {
    next(error);
  }
};