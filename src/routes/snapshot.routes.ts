import { Router } from 'express'

import { SnapshotController } from '../controllers'
import { asyncHandler } from '../utils'

const router = Router()

router.get('/', asyncHandler(SnapshotController.getSnapshots))
router.get('/latest', asyncHandler(SnapshotController.getLatestSnapshot))
router.get('/:id', asyncHandler(SnapshotController.getSnapshot))

export const snapshotRoutes = { path: '/api/snapshots', router }
