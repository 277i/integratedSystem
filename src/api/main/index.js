import request from '@/utils/request'
export function listUserPlatform(params, data) {
  return request({
    url: '/api/Platform/listUserPlatform',
    method: 'post',
    needtoken: true,
    params,
    data,
  })
}
export function ChangePASSWORD(params, data) {
  return request({
    url: '/api/User/ChangePassword',
    method: 'post',
    needtoken: true,
    params,
    data,
  })
}
export function VerifyOldPassword(params, data) {
  return request({
    url: '/api/User/VerifyOldPassword',
    method: 'post',
    needtoken: true,
    params,
    data,
  })
}
