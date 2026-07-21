import { Router } from 'express'

import { BankController } from '../controllers'
import { asyncHandler } from '../utils'
import { bankRoutes } from './bank.routes'
import { changeRoutes } from './change.routes'
import { dashboardRoutes } from './dashboard.routes'
import { scanRoutes } from './scan.routes'
import { snapshotRoutes } from './snapshot.routes'

// /api/categories — mustaqil endpoint
const categoriesRouter = Router()
categoriesRouter.get('/', asyncHandler(BankController.getCategories))
const categoryRoutes = { path: '/api/categories', router: categoriesRouter }

export const Routes: Array<{ path: string; router: Router }> = [
   dashboardRoutes,
   categoryRoutes,
   bankRoutes,
   snapshotRoutes,
   changeRoutes,
   scanRoutes,
]
