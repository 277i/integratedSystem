import request from '@/utils/request'

//登录
export function login(data) {
  return request({
    url: '/api/User/UserLogin',
    method: 'POST',
    params: data,
  })
}
