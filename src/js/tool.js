// ====================工具函数==================== //

/*
 * fn:格式化时间
 * des:把秒数换算成 mm:ss，分与秒不足两位时补零
 * type:private
 * param:
 *   - time 待格式化的秒数
 * return：形如 03:52 的时间字符串
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，分与秒取整后补零拼成 mm:ss
 */
function formatTime(time) {
    const minute = Math.floor(time / 60)
    const second = Math.floor(time % 60)
    return `${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`
}

/*
 * fn:限制取值范围
 * des:把数值夹到指定的上下限之间，越界时取边界值
 * type:private
 * param:
 *   - num 待限制的数值
 *   - min 允许的最小值
 *   - max 允许的最大值
 * return：限制后的数值
 * date:2026-12-29
 * history:
 *   - 2026-12-29 创建，供键盘调节进度与音量时夹取边界
 */
function checkParam(num,min,max) {
    return Math.min(Math.max(num,min),max)
}
