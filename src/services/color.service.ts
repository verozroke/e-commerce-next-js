
import { ColorFormValidator } from '@/app/(dashboard)/[storeId]/(routes)/colors/[colorId]/components/color-form'
import axios from 'axios'

class ColorService {
  async createColor(storeId: string, body: ColorFormValidator) {
    return axios.post(`/api/${storeId}/colors`, body)
  }

  async updateColor(storeId: string, colorId: string, body: ColorFormValidator) {
    return axios.patch(`/api/${storeId}/colors/${colorId}`, body)
  }

  async deleteColor(storeId: string, colorId: string) {
    return axios.delete(`/api/${storeId}/colors/${colorId}`)
  }
}

const colorService = new ColorService()

export default colorService
