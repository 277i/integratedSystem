import request from '@/utils/request'

//登录
export function login(data) {
  return request({
    url: '/api/User/UserLogin',
    method: 'POST',
    params: data,
  })
}
//菜单权限
export function getMenuList(data) {
  return request({
    url: '/api/User/GetUserMenuAndFunctions',
    method: 'POST',
    params: data,
    needtoken: true,
  })
}
//获取列表
//获取树形接口一级数据
export const getEleoff = (data) => {
  return request({
    url: '/api/Basic/GetEleoff',
    method: 'POST',
    params: data,
    needtoken: true,
    data: {
      eleoffid: '',
      eleoffname: '',
      peleoffid: '',
      eleoffevel: 0,
    },
  })
}
//获取默认线路
export function getMline(data) {
  return request({
    url: '/api/Basic/GetMline',
    method: 'POST',
    params: data,
    needtoken: true,
    data: {
      lI_MLINEID: [],
      mlname: '',
      remark: '',
      lI_VOLEVEL: [],
      stationiD1: '',
      stationiD2: '',
      lI_ELEOFFID: [],
      splits: 0,
    },
  })
}

//获取复杂线路
export function getNetLineNotDrawData(data) {
  return request({
    url: '/api/NetLine/GetNetLineNotDrawData',
    method: 'POST',
    params: data,
    needtoken: true,
    data: {
      netmlineid: '',
      netmlname: '',
      remark: '',
      eleoffid: '',
      mainstationid: '',
      drawlinedata: '',
      selectlinefirst: 0,
    },
  })
}

//查询列表接口
export function getDeviceInfo(params, data) {
  return request({
    url: '/api/Basic/GetDeviceInfo',
    method: 'POST',
    params,
    needtoken: true,
    data,
  })
}

// 查询参数项接口
export function getDeviceParConfig(params, data) {
  return request({
    url: '/api/Basic/GetDeviceParConfig',
    method: 'POST',
    params,
    needtoken: true,
    data,
  })
}

// 点击明细行查看对应参数项接口
export function getDeviceParData(params, data) {
  return request({
    url: '/api/Basic/GetDeviceParData',
    method: 'POST',
    params,
    needtoken: true,
    data,
  })
}

//获取变比数据接口
export function getDeviceRatio(params, data) {
  return request({
    url: '/api/Basic/GetDeviceRatio',
    method: 'POST',
    params,
    needtoken: true,
    data,
  })
}

//发送数据接口
export function toSendData(params, data) {
  return request({
    url: '/api/SendData/InsertSendCom',
    method: 'POST',
    params,
    needtoken: true,
    data,
  })
}
