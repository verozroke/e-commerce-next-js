import { ProductFormValidator } from '@/app/(dashboard)/[storeId]/(routes)/products/[productId]/components/product-form'
import axios from 'axios'

class ProductService {
  async createProduct(storeId: string, body: ProductFormValidator) {
    return axios.post(`/api/${storeId}/products`, body)
  }

  async updateProduct(storeId: string, productId: string, body: ProductFormValidator) {
    return axios.patch(`/api/${storeId}/products/${productId}`, body)
  }

  async deleteProduct(storeId: string, productId: string) {
    return axios.delete(`/api/${storeId}/products/${productId}`)
  }
}

const productService = new ProductService()

export default productService
