import type { SettingsFormValidator } from '@/app/(dashboard)/[storeId]/(routes)/settings/components/settings-form';
import type { createStoreFormValidator } from '@/components/modals/store-modal'
import axios from 'axios'

class StoreService {
  async createStore(body: createStoreFormValidator) {
    return axios.post(`/api/stores`, body)
  }

  async updateStore(body: SettingsFormValidator, storeId: string) {
    return axios.patch(`/api/stores/${storeId}`, body)
  }

  async deleteStore(storeId: string) {
    return axios.delete(`/api/stores/${storeId}`)
  }
}

const storeService = new StoreService()

export default storeService
