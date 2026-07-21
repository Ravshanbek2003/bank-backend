import { Router } from 'express'

import { ScanController } from '../controllers'
import { asyncHandler } from '../utils'

const router = Router()

router.post('/', asyncHandler(ScanController.triggerScan))
router.get('/runs', asyncHandler(ScanController.getScanRuns))
router.get('/runs/:id', asyncHandler(ScanController.getScanRun))

export const scanRoutes = { path: '/api/scan', router }
