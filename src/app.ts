import cors from 'cors'
import helmet from 'helmet'
import { ReasonPhrases, StatusCodes } from 'http-status-codes'

import express, { Application, Request, Response, Router } from 'express'

import { CATEGORIES, CATEGORY_KEYS } from './constants'
import { Routes } from './routes'
import { CONNECT_DB, HttpException, IP, errorMiddleware, noAsyncHandler } from './utils'

export class App {
   public app: Application

   public constructor() {
      this.app = express()

      void CONNECT_DB()

      this.initializeConfig()
      this.initializeControllers()
      this.initializeErrorHandling()
   }

   private initializeConfig(): void {
      this.app.set('trust proxy', IP ? `loopback, ${IP}` : 'loopback')

      this.app.use(
         cors({
            origin: (_origin, callback) => callback(null, true),
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
            allowedHeaders: [
               'Content-Type',
               'Authorization',
               'X-Requested-With',
               'Accept',
               'Origin',
            ],
            maxAge: 86400,
         }),
      )

      this.app.use(express.json({ limit: '2mb' }))
      this.app.use(express.urlencoded({ extended: true }))

      this.app.use(
         helmet({
            contentSecurityPolicy: false,
            crossOriginResourcePolicy: { policy: 'cross-origin' },
         }),
      )
   }

   private initializeControllers(): void {
      // Sog'liq / info endpoint
      this.app.get(
         '/',
         noAsyncHandler((_req: Request, res: Response) =>
            res.status(StatusCodes.OK).json({
               success: true,
               service: 'Bank tariflari monitoringi — AI agent (Backend)',
               msg: ReasonPhrases.OK,
               categories: CATEGORY_KEYS.map(k => CATEGORIES[k].label_uz),
               endpoints: [
                  'GET  /api/dashboard',
                  'GET  /api/categories',
                  'GET  /api/banks',
                  'GET  /api/banks/:slug',
                  'PUT  /api/banks/:slug/sources',
                  'GET  /api/snapshots',
                  'GET  /api/snapshots/latest',
                  'GET  /api/snapshots/:id',
                  'GET  /api/changes',
                  'GET  /api/changes/:id',
                  'PATCH /api/changes/:id/review',
                  'POST /api/scan',
                  'GET  /api/scan/runs',
                  'GET  /api/scan/runs/:id',
               ],
            }),
         ),
      )

      Routes.forEach((controller: { path: string; router: Router }) => {
         this.app.use(controller.path, controller.router)
      })

      this.app.all(/.*/, (_req, _res, next) => {
         next(
            new HttpException(
               StatusCodes.NOT_FOUND,
               ReasonPhrases.NOT_FOUND,
               'Endpoint topilmadi!',
            ),
         )
      })
   }

   private initializeErrorHandling(): void {
      this.app.use(errorMiddleware)
   }
}
