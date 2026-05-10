const { getStockLogsLocal } = require('../../utils/db')
const { getRandomMascot } = require('../../utils/mascot')

Page({
  data: {
    logs: [],
    typeOptions: ['全部', '入库', '出库'],
    typeIndex: 0,
    startTime: '',
    endTime: '',
    mascotSrc: ''
  },

  onShow() {
    this.setData({ mascotSrc: getRandomMascot() })
    this.loadLogs()
  },

  async loadLogs() {
    try {
      const { typeIndex, startTime, endTime } = this.data
      const type = typeIndex === 0 ? '' : (typeIndex === 1 ? 'in' : 'out')
      const logs = await getStockLogsLocal({
        type: type || undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        pageSize: 50
      })
      this.setData({
        logs: logs.map(log => ({
          ...log,
          timeText: this.formatTime(log.createdTime)
        }))
      })
    } catch (err) {
      console.error('加载失败', err)
    }
  },

  formatTime(date) {
    if (!date) return ''
    const d = new Date(date)
    const pad = n => n.toString().padStart(2, '0')
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
  },

  onTypeChange(e) { this.setData({ typeIndex: parseInt(e.detail.value) }); this.loadLogs() },
  onStartChange(e) { this.setData({ startTime: e.detail.value }); this.loadLogs() },
  onEndChange(e) { this.setData({ endTime: e.detail.value }); this.loadLogs() }
})
