import request from '@/utils/request'

//查询列表接口
export function getDeviceInfo(params, data) {
  return request({
    url: '/api/Basic/GetDeviceInfo',
    method: 'POST',
    needtoken: true,
    params,
    data,
  })
}

// 查询参数项接口
export function getDeviceParConfig(params, data) {
  return request({
    url: '/api/Basic/GetDeviceParConfig',
    method: 'POST',
    needtoken: true,
    params,
    data,
  })
}

// 点击明细行查看对应参数项接口
export function getDeviceParData(params, data) {
  return request({
    url: '/api/Basic/GetDeviceParData',
    method: 'POST',
    needtoken: true,
    params,
    data,
  })
}

//获取变比数据接口
export function getDeviceRatio(params, data) {
  return request({
    url: '/api/Basic/GetDeviceRatio',
    method: 'POST',
    needtoken: true,
    params,
    data,
  })
}

//发送数据接口
export function toSendData(params, data) {
  return request({
    url: '/api/SendData/InsertSendCom',
    method: 'POST',
    needtoken: true,
    params,
    data,
  })
}
