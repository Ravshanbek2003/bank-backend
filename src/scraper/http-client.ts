import axios, { AxiosRequestConfig } from 'axios'

import { HTTP_TIMEOUT } from '../utils/secrets'

const DEFAULT_HEADERS = {
   'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/124.0 Safari/537.36 CBU-FCP-Monitor/1.0',
   Accept: 'text/html,application/xhtml+xml,application/pdf,*/*',
   'Accept-Language': 'uz,ru;q=0.9,en;q=0.8',
}

export interface FetchedResource {
   ok: boolean
   status: number
   contentType: string
   finalUrl: string
   /** Matnli javob (HTML) */
   text?: string
   /** Binar javob (PDF va h.k.) */
   buffer?: Buffer
   error?: string
}

/**
 * URL bo'yicha resurs oladi. Content-Type ga qarab HTML matn yoki PDF buffer qaytaradi.
 */
export const fetchResource = async (url: string): Promise<FetchedResource> => {
   const config: AxiosRequestConfig = {
      timeout: HTTP_TIMEOUT,
      maxRedirects: 5,
      responseType: 'arraybuffer',
      headers: DEFAULT_HEADERS,
      // 4xx/5xx da ham throw qilmaymiz — o'zimiz hal qilamiz
      validateStatus: () => true,
      // O'zbek bank saytlarida ba'zan self-signed sertifikat bo'ladi
   }

   try {
      const res = await axios.get(url, config)
      const contentType = String(res.headers['content-type'] || '').toLowerCase()
      const finalUrl =
         (res.request?.res?.responseUrl as string | undefined) || url
      const ok = res.status >= 200 && res.status < 400

      const data = Buffer.from(res.data)

      if (contentType.includes('pdf') || url.toLowerCase().endsWith('.pdf')) {
         return { ok, status: res.status, contentType, finalUrl, buffer: data }
      }

      return {
         ok,
         status: res.status,
         contentType,
         finalUrl,
         text: data.toString('utf-8'),
      }
   } catch (err: any) {
      return {
         ok: false,
         status: 0,
         contentType: '',
         finalUrl: url,
         error: err?.message || 'Network xatosi',
      }
   }
}
