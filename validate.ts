import { Response, NextFunction } from 'express';
import { FilterQuery } from 'mongoose';
import { Parser } from 'json2csv';
import { Lead, ILeadDocument } from '../models/Lead';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse, LeadQuery, LeadStatus, LeadSource } from '../types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export const getLeads = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      status,
      source,
      search,
      sort = 'latest',
      page = DEFAULT_PAGE,
      limit = DEFAULT_LIMIT,
    } = req.query as unknown as LeadQuery;

    const filter: FilterQuery<ILeadDocument> = {};

    if (status) filter.status = status as LeadStatus;
    if (source) filter.source = source as LeadSource;

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;
    const sortOrder = sort === 'oldest' ? 1 : -1;

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Lead.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);

    const response: ApiResponse = {
      success: true,
      message: 'Leads retrieved successfully',
      data: leads,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    };

    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
};

export const getLeadById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params['id'])
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    const response: ApiResponse = {
      success: true,
      message: 'Lead retrieved successfully',
      data: lead,
    };

    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
};

export const createLead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, status, source, notes, assignedTo } = req.body as {
      name: string;
      email: string;
      status: LeadStatus;
      source: LeadSource;
      notes?: string;
      assignedTo?: string;
    };

    const lead = await Lead.create({
      name,
      email,
      status: status ?? 'New',
      source,
      notes,
      assignedTo,
      createdBy: req.user?.userId,
    });

    const populated = await lead.populate('createdBy', 'name email');

    const response: ApiResponse = {
      success: true,
      message: 'Lead created successfully',
      data: populated,
    };

    res.status(201).json(response);
  } catch (err) {
    next(err);
  }
};

export const updateLead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params['id']);

    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    // Sales users can only update leads they created
    if (
      req.user?.role === 'sales' &&
      lead.createdBy.toString() !== req.user.userId
    ) {
      return next(new AppError('Forbidden. You can only update your own leads.', 403));
    }

    const updated = await Lead.findByIdAndUpdate(req.params['id'], req.body, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email');

    const response: ApiResponse = {
      success: true,
      message: 'Lead updated successfully',
      data: updated,
    };

    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
};

export const deleteLead = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params['id']);

    if (!lead) {
      return next(new AppError('Lead not found', 404));
    }

    // Sales users can only delete leads they created
    if (
      req.user?.role === 'sales' &&
      lead.createdBy.toString() !== req.user.userId
    ) {
      return next(new AppError('Forbidden. You can only delete your own leads.', 403));
    }

    await Lead.findByIdAndDelete(req.params['id']);

    const response: ApiResponse = {
      success: true,
      message: 'Lead deleted successfully',
    };

    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
};

export const exportLeadsCSV = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, source, search } = req.query as Partial<LeadQuery>;

    const filter: FilterQuery<ILeadDocument> = {};
    if (status) filter.status = status;
    if (source) filter.source = source;
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [{ name: searchRegex }, { email: searchRegex }];
    }

    const leads = await Lead.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const fields = ['name', 'email', 'status', 'source', 'notes', 'createdAt'];
    const parser = new Parser({ fields });
    const csv = parser.parse(leads);

    res.header('Content-Type', 'text/csv');
    res.attachment('leads-export.csv');
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
};

export const getLeadStats = async (
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await Lead.aggregate([
      {
        $facet: {
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          bySource: [{ $group: { _id: '$source', count: { $sum: 1 } } }],
          total: [{ $count: 'count' }],
        },
      },
    ]);

    const response: ApiResponse = {
      success: true,
      message: 'Stats retrieved successfully',
      data: stats[0],
    };

    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
};
