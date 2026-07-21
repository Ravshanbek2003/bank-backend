import { Router } from 'express'

import { BankController, DashboardController } from '../controllers'
import { asyncHandler } from '../utils'

const router = Router()

router.get('/', asyncHandler(DashboardController.getDashboard))
// Kategoriyalar ro'yxati dashboard bilan bog'liq — shu yerda ham beramiz
router.get('/categories', asyncHandler(BankController.getCategories))

export const dashboardRoutes = { path: '/api/dashboard', router }
