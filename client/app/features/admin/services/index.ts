import { APIAdminRepository } from '../repositories';
import { AdminService } from './admin.service';

const apiRepository = new APIAdminRepository();

export const adminService = new AdminService(apiRepository);
