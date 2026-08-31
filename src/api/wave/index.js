import request from '@/utils/request'

//查询列表接口
export function getWaveList(params, data) {
  return request({
    url: '/api/Wave/GetWaveList',
    method: 'POST',
    needtoken: true,
    params,
    data,
  })
}

// 查询行波数据接口
export function getTravelingWaveData(params, data) {
  return request({
    url: '/api/Wave/GetTravelingWaveData',
    method: 'POST',
    needtoken: true,
    params,
    data,
  })
}
