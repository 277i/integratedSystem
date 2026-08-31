/**
 * 通用js方法封装处理
 * Copyright (c) 2019 ruoyi
 */

// 日期格式化
export function parseTime(time, pattern) {
  if (arguments.length === 0 || !time) {
    return null
  }
  const format = pattern || '{y}-{m}-{d} {h}:{i}:{s}'
  let date
  if (typeof time === 'object') {
    date = time
  } else {
    // 处理长数字时间戳（yyyyMMddhhmmssSSS格式）
    if (typeof time === 'string' && /^[0-9]{17}$/.test(time)) {
      const year = time.substring(0, 4)
      const month = time.substring(4, 6)
      const day = time.substring(6, 8)
      const hour = time.substring(8, 10)
      const minute = time.substring(10, 12)
      const second = time.substring(12, 14)
      const millisecond = time.substring(14, 17)

      const dateStr = `${year}-${month}-${day}T${hour}:${minute}:${second}.${millisecond}`
      date = new Date(dateStr)
    } else if (typeof time === 'string' && /^[0-9]+$/.test(time)) {
      time = parseInt(time)
    } else if (typeof time === 'string') {
      time = time
        .replace(new RegExp(/-/gm), '/')
        .replace('T', ' ')
        .replace(new RegExp(/\.[\d]{3}/gm), '')
    }
    if (typeof time === 'number' && time.toString().length === 10) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay(),
  }
  const time_str = format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
    let value = formatObj[key]
    // Note: getDay() returns 0 on Sunday
    if (key === 'a') {
      return ['日', '一', '二', '三', '四', '五', '六'][value]
    }
    if (result.length > 0 && value < 10) {
      value = '0' + value
    }
    return value || 0
  })
  return time_str
}
//YYYY-MM-DD HH:MM:SS.sss
export function convertToDate(dateString) {
  // 检查是否已经是标准的日期格式 YYYY-MM-DD HH:MM:SS.sss
  const standardFormatRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3}$/
  if (standardFormatRegex.test(dateString)) {
    // 如果已经是标准格式，直接返回原字符串
    return dateString
  }
  // 否则，将输入字符串转换为标准格式
  const year = dateString.slice(0, 4)
  const month = dateString.slice(4, 6)
  const day = dateString.slice(6, 8)
  const hour = dateString.slice(8, 10)
  const minute = dateString.slice(10, 12)
  const second = dateString.slice(12, 14)
  const millisecond = dateString.slice(14, 17)
  return `${year}-${month}-${day} ${hour}:${minute}:${second}.${millisecond}`
}
// eg:"2025-04-16 08:05:46.483.995.700"
export function formatCustomTimestamp(timestamp) {
  if (timestamp.length !== 23) {
    throw new Error('Timestamp must be 23 characters long (YYYYMMDDHHMMSSNNNNNNNNN)')
  }
  // 解析时间戳
  const year = timestamp.substring(0, 4)
  const month = timestamp.substring(4, 6)
  const day = timestamp.substring(6, 8)
  const hours = timestamp.substring(8, 10)
  const minutes = timestamp.substring(10, 12)
  const seconds = timestamp.substring(12, 14)
  const nanos = timestamp.substring(14, 23) // 纳秒部分（9位）
  // 将纳秒分成 3 组（每组 3 位）
  const nanoPart1 = nanos.substring(0, 3)
  const nanoPart2 = nanos.substring(3, 6)
  const nanoPart3 = nanos.substring(6, 9)
  // 组合成目标格式
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${nanoPart1}.${nanoPart2}.${nanoPart3}`
}

//传入时间戳和增加的微秒或者毫秒，返回时间戳'20250417080550000000000',默认为微秒
export function addTimeToTimestamp(timestamp, value, unit = 'us') {
  if (timestamp.length !== 23) {
    throw new Error('Timestamp must be 23 characters long (YYYYMMDDHHMMSSNNNNNNNNN)')
  }
  // 解析时间戳
  const year = timestamp.substring(0, 4)
  const month = timestamp.substring(4, 6)
  const day = timestamp.substring(6, 8)
  const hours = timestamp.substring(8, 10)
  const minutes = timestamp.substring(10, 12)
  const seconds = timestamp.substring(12, 14)
  const nanos = timestamp.substring(14, 23) // 纳秒部分（9位）

  // 计算要增加的纳秒数
  let addedNanos
  if (unit === 'us') {
    addedNanos = value * 1000 // 1微秒 = 1000纳秒
  } else if (unit === 'ms') {
    addedNanos = value * 1e6 // 1毫秒 = 1,000,000纳秒
  } else {
    throw new Error('Invalid unit. Use "us" (microseconds) or "ms" (milliseconds)')
  }
  // 计算新的纳秒和可能的进位
  let totalNanos = parseInt(nanos, 10) + addedNanos
  let extraSeconds = Math.floor(totalNanos / 1e9)
  const newNanos = totalNanos % 1e9

  // 创建 Date 对象并增加额外秒数
  const date = new Date(`${year}-${month}-${day}T${hours}:${minutes}:${seconds}Z`)
  date.setSeconds(date.getSeconds() + extraSeconds)

  // 重新格式化为时间戳
  const pad = (num, length) => num.toString().padStart(length, '0')
  const newTimestamp = [
    pad(date.getUTCFullYear(), 4),
    pad(date.getUTCMonth() + 1, 2),
    pad(date.getUTCDate(), 2),
    pad(date.getUTCHours(), 2),
    pad(date.getUTCMinutes(), 2),
    pad(date.getUTCSeconds(), 2),
    pad(newNanos, 9),
  ].join('')

  return newTimestamp
}

// 表单重置
export function resetForm(refName) {
  if (this.$refs[refName]) {
    this.$refs[refName].resetFields()
  }
}

// 添加日期范围
export function addDateRange(params, dateRange, propName, isdiy) {
  let search = params
  search.params =
    typeof search.params === 'object' && search.params !== null && !Array.isArray(search.params)
      ? search.params
      : {}
  dateRange = Array.isArray(dateRange) ? dateRange : []
  if (isdiy) {
    search['startTime'] = dateRange[0]
    search['endTime'] = dateRange[1]
  } else {
    if (typeof propName === 'undefined') {
      search.params['beginTime'] = dateRange[0]
      search.params['endTime'] = dateRange[1]
    } else if (propName == 1) {
      search['beginTime'] = dateRange[0]
      search['endTime'] = dateRange[1]
    } else {
      search.params['begin' + propName] = dateRange[0]
      search.params['end' + propName] = dateRange[1]
    }
  }

  return search
}

// 回显数据字典
export function selectDictLabel(datas, value) {
  if (value === undefined) {
    return ''
  }
  var actions = []
  Object.keys(datas).some((key) => {
    if (datas[key].value == '' + value) {
      actions.push(datas[key].label)
      return true
    }
  })
  if (actions.length === 0) {
    actions.push(value)
  }
  return actions.join('')
}

// 回显数据字典（字符串数组）
export function selectDictLabels(datas, value, separator) {
  if (value === undefined || value.length === 0) {
    return ''
  }
  if (Array.isArray(value)) {
    value = value.join(',')
  }
  var actions = []
  var currentSeparator = undefined === separator ? ',' : separator
  var temp = value.split(currentSeparator)
  Object.keys(value.split(currentSeparator)).some((val) => {
    var match = false
    Object.keys(datas).some((key) => {
      if (datas[key].value == '' + temp[val]) {
        actions.push(datas[key].label + currentSeparator)
        match = true
      }
    })
    if (!match) {
      actions.push(temp[val] + currentSeparator)
    }
  })
  return actions.join('').substring(0, actions.join('').length - 1)
}

// 字符串格式化(%s )
export function sprintf(str) {
  var args = arguments,
    flag = true,
    i = 1
  str = str.replace(/%s/g, function () {
    var arg = args[i++]
    if (typeof arg === 'undefined') {
      flag = false
      return ''
    }
    return arg
  })
  return flag ? str : ''
}

// 转换字符串，undefined,null等转化为""
export function parseStrEmpty(str) {
  if (!str || str == 'undefined' || str == 'null') {
    return ''
  }
  return str
}

// 数据合并
export function mergeRecursive(source, target) {
  for (var p in target) {
    try {
      if (target[p].constructor == Object) {
        source[p] = mergeRecursive(source[p], target[p])
      } else {
        source[p] = target[p]
      }
    } catch (e) {
      source[p] = target[p]
    }
  }
  return source
}

/**
 * 构造树型结构数据
 * @param {*} data 数据源
 * @param {*} id id字段 默认 'id'
 * @param {*} parentId 父节点字段 默认 'parentId'
 * @param {*} children 孩子节点字段 默认 'children'
 */
export function handleTree(data, id, parentId, children) {
  let config = {
    id: id || 'id',
    parentId: parentId || 'parentId',
    childrenList: children || 'children',
  }

  var childrenListMap = {}
  var nodeIds = {}
  var tree = []

  for (let d of data) {
    let parentId = d[config.parentId]
    if (childrenListMap[parentId] == null) {
      childrenListMap[parentId] = []
    }
    nodeIds[d[config.id]] = d
    childrenListMap[parentId].push(d)
  }

  for (let d of data) {
    let parentId = d[config.parentId]
    if (nodeIds[parentId] == null) {
      tree.push(d)
    }
  }

  for (let t of tree) {
    adaptToChildrenList(t)
  }

  function adaptToChildrenList(o) {
    if (childrenListMap[o[config.id]] !== null) {
      o[config.childrenList] = childrenListMap[o[config.id]]
    }
    if (o[config.childrenList]) {
      for (let c of o[config.childrenList]) {
        adaptToChildrenList(c)
      }
    }
  }
  return tree
}

/**
 * 参数处理
 * @param {*} params  参数
 */
export function tansParams(params) {
  let result = ''
  for (const propName of Object.keys(params)) {
    const value = params[propName]
    var part = encodeURIComponent(propName) + '='
    if (value !== null && value !== '' && typeof value !== 'undefined') {
      if (typeof value === 'object') {
        for (const key of Object.keys(value)) {
          if (value[key] !== null && value[key] !== '' && typeof value[key] !== 'undefined') {
            let params = propName + '[' + key + ']'
            var subPart = encodeURIComponent(params) + '='
            result += subPart + encodeURIComponent(value[key]) + '&'
          }
        }
      } else {
        result += part + encodeURIComponent(value) + '&'
      }
    }
  }
  return result
}

// 返回项目路径
export function getNormalPath(p) {
  if (p.length === 0 || !p || p == 'undefined') {
    return p
  }
  let res = p.replace('//', '/')
  if (res[res.length - 1] === '/') {
    return res.slice(0, res.length - 1)
  }
  return res
}

// 验证是否为blob格式
export function blobValidate(data) {
  return data.type !== 'application/json'
}
