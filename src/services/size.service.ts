
import { SizeFormValidator } from '@/app/(dashboard)/[storeId]/(routes)/sizes/[sizeId]/components/size-form'
import axios from 'axios'

class SizeService {
  async createSize(storeId: string, body: SizeFormValidator) {
    return axios.post(`/api/${storeId}/sizes`, body)
  }

  async updateSize(storeId: string, sizeId: string, body: SizeFormValidator) {
    return axios.patch(`/api/${storeId}/sizes/${sizeId}`, body)
  }

  async deleteSize(storeId: string, sizeId: string) {
    return axios.delete(`/api/${storeId}/sizes/${sizeId}`)
  }
}

const sizeService = new SizeService()

export default sizeService
