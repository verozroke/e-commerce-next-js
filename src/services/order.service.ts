import axios from 'axios'

class OrderService {
  async setPaid(storeId: string, orderId: string, isPaid: boolean) {
    return axios.patch(`/api/${storeId}/orders/${orderId}`, { isPaid })
  }
}

const orderService = new OrderService()

export default orderService
