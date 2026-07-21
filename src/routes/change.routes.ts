import { Router } from 'express'

import { ChangeController } from '../controllers'
import { asyncHandler } from '../utils'

const router = Router()

router.get('/', asyncHandler(ChangeController.getChanges))
router.get('/:id', asyncHandler(ChangeController.getChange))
router.patch('/:id/review', asyncHandler(ChangeController.reviewChange))

export const changeRoutes = { path: '/api/changes', router }
