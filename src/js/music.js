// ====================选择器组==================== //
const audioMainEl = document.querySelector('.audio')
const audioStandbyEl = new Audio()
const progressEl = document.querySelector('.progress-el')
const volEl = document.querySelector('.vol-el')
const speedEl = document.querySelector('.speed-el')
const speedTextEl = document.querySelector('.speed-text')

const controlPrevEl = document.querySelector('.control-prev')
const controlNextEl = document.querySelector('.control-next')
const controlStatusEl = document.querySelector('.control-status')
const controlModeEl = document.querySelector('.control-mode')

const modeIndexEl = document.querySelector('.mode-index')
const modeLoopEl = document.querySelector('.mode-loop')
const modeRandomEl = document.querySelector('.mode-random')

const infoCoverEl = document.querySelector('.info-cover')
const infoNameEl = document.querySelector('.info-name')
const infoArtistEl = document.querySelector('.info-artist')
const infoAlbumEl = document.querySelector('.info-album')
const listAreaEl = document.querySelector('.list-area')
const progressValueEl = document.querySelector('.progress-value')
const speedValueEl = document.querySelector('.speed-value')

const volIconEl = document.querySelector('.vol-icon')
const volMuteEl = document.querySelector('.vol-mute')
const volValueEl = document.querySelector('.vol-value')
const playIconEl = document.querySelector('.play-icon')
const pauseIconEl = document.querySelector('.pause-icon')
const coarsePointer = window.matchMedia('(pointer: coarse)')

const setBtnEl = document.querySelector('.set-btn')
const setAreaEl = document.querySelector('.set-area')
const setCloseEl = document.querySelector('.set-close')
// ====================全局状态==================== //

let index = 0
let lastVol = 1
let mode = 'index'
const modeList = ['index','loop','random']

// ====================歌曲播放暂停==================== //

/*
 * fn：播放或暂停
 * des：按 audioEl.paused 决定调用 play 还是 pause，图标改由 play/pause 事件同步
 * type：private
 * param：无
 * return：无
 * history：
 *   - 2026-12-27 按 isPlaying 调用 play 或 pause 并同步图标
 *   - 2026-12-31 改用只读属性 audioEl.paused 判断，删掉 isPlaying 与手动切图标
 */
function changeStatus() {
    if(audioEl.paused) {
        audioEl.play().catch(()=> {})
    }
    else {
        audioEl.pause()
    }
}

controlStatusEl.addEventListener('click',()=> {
    changeStatus()
})

// ====================歌曲轮换==================== //
/*
 * fn：随机下标
 * des：在歌曲总数范围内取一个随机整数，与当前下标相同时顺延一位，避免连续播同一首
 * type：private
 * param：无
 * return：随机得到的歌曲下标
 * history：2026-12-29 创建，供随机播放取下标
 */
function randomIndex() {
    let nextIndex = Math.floor(Math.random() * musicList.length)
    if(nextIndex === index) {
        nextIndex = (nextIndex + 1) % musicList.length
    }
    return nextIndex
}

/*
 * fn：切换模式图标
 * des：按 mode 在顺序、单曲循环、随机三个图标之间切换显示
 * type：private
 * param：无
 * return：无
 * history：2026-12-29 创建，按 mode 切换三个模式图标
 */
function changeModeIcon() {
    if(mode === 'index') {
        modeIndexEl.style.display = 'flex'
        modeLoopEl.style.display = 'none'
        modeRandomEl.style.display = 'none'
    }
    else if(mode === 'loop') {
        modeIndexEl.style.display = 'none'
        modeLoopEl.style.display = 'flex'
        modeRandomEl.style.display = 'none'
    }
    else if(mode === 'random') {
        modeIndexEl.style.display = 'none'
        modeLoopEl.style.display = 'none'
        modeRandomEl.style.display = 'flex'
    }
}

/*
 * fn：切换播放模式
 * des：按 modeList 的顺序循环前移，越界时回到第一项，切换后同步图标
 * type：private
 * param：无
 * return：无
 * history：2026-12-29 创建，在顺序、单曲循环、随机之间循环切换
 */
function changeMode() {
    let next = modeList.indexOf(mode) + 1
    if(next > modeList.length - 1) {
        next = 0
    }
    mode = modeList[next]
    changeModeIcon()
    preloadIndex = -1
    preloadNext()
}

controlModeEl.addEventListener('click',()=> {
    changeMode()
})


/*
 * fn：切换歌曲
 * des：按已经改好的 index 重新初始化播放器，并直接开始播放
 * type：private
 * param：无
 * return：无
 * history：
 *   - 2026-12-27，初始化后直接播放
 *   - 2026-12-29 末尾接入列表高亮，切歌后同步选中项
 *   - 2026-12-31 删除 isPlaying 与手动切图标，改由 play/pause 事件同步
 *   - 2026-12-31 备用元素已预载当前歌时直接轮换，避免熄屏切歌重新加载
 */
function changeMusic() {
    const path = musicList[index].path
    preloadIndex = -1

    // 预载命中就轮换元素（audioSwap 内完成），没命中只能给当前元素重新加载
    if(!audioRotate(path)) {
        audioEl.src = path
    }

    musicInit()
    audioEl.play().catch(()=> {})
    listItemActive()
    preloadNext()
}

/*
 * fn：上一首
 * des：index 减一，小于 0 时绕回列表末尾，再切换歌曲
 * type：private
 * param：无
 * return：无
 * history：2026-12-27，index 减一并在越界时绕回末尾
 */
function prevMusicEvent() {
    if(mode === 'random'){
        index = randomIndex()
    }
    else {
        index -= 1
        if(index < 0) {
            index = musicList.length - 1
        }
    }    
    changeMusic()
}

/*
 * fn：下一首
 * des：index 加一，超出末位时绕回第一首，再切换歌曲
 * type：private
 * param：无
 * return：无
 * history：2026-12-27 ，index 加一并在越界时绕回第一首
 */
function nextMusicEvent() {
    if(mode === 'random') {
        // 随机模式优先用已预载的那一首，保证切换时能直接轮换
        index = preloadIndex >= 0 ? preloadIndex : randomIndex()
    }
    else {
        index += 1
        if(index>musicList.length-1) {
            index = 0
        }
    }    
    changeMusic()
}

controlPrevEl.addEventListener('click',()=> {
    if(mode === 'loop') {
        audioEl.loop = true
        
    }
    prevMusicEvent()
})

controlNextEl.addEventListener('click',()=> {
    if(mode === 'loop') {
        audioEl.loop = false
    }    
    nextMusicEvent()
})

/*
 * fn：点击列表项
 * des：从被点中的列表项上取回下标，改写 index 后切歌
 * type：private
 * param：event 列表容器的点击事件对象
 * return：无
 * history：2026-12-28 创建，通过 closest 定位列表项并切歌
 */
function listItemEvent(event) {
    let item = event.target.closest('.list-item')
    index = Number(item.dataset.id)
    changeMusic()
}

listAreaEl.addEventListener('click',(event)=>{
    listItemEvent(event)
})

// ====================进度控制==================== //

/*
 * fn：跳转进度
 * des：把音频播放位置设到指定秒数，并刷新进度条右侧的时间文本
 * type：private
 * param：_progress 目标播放进度，单位为秒
 * return：无
 * history：2026-12-27 创建，写入 currentTime 并刷新右侧时间文本
 */
function changeProgress(_progress) {
    audioEl.currentTime = Number(_progress)
    progressValueEl.innerHTML = `${formatTime(audioEl.currentTime)}/${musicList[index].duration}`
}

/*
 * fn：刷新进度显示
 * des：把音频当前播放时间同步到进度条与右侧的时间文本
 * type：private
 * param：无
 * return：无
 * history：2026-12-30 创建，从 timeupdate 回调中抽出进度刷新逻辑
 */
function updateProgress() {
    progressEl.value = audioEl.currentTime
    progressValueEl.innerHTML = `${formatTime(audioEl.currentTime)}/${musicList[index].duration}`
}

/*
 * fn：渲染预加载进度
 * des：取 buffered 最后一段的结束时间换算成百分比写入 --buffered，由 CSS 画成轨道底色
 * type：private
 * param：无
 * return：无
 * history：
 *   - 2026-12-31 创建，先只打印 buffered 调试
 *   - 2026-12-31 改为写 --buffered，并把缓冲进度画到进度条轨道上
 */
function renderPreloadProgress() {
    if(!audioEl.buffered.length || !audioEl.duration) {
        return
    }
    const end = audioEl.buffered.end(audioEl.buffered.length - 1)
    const percent = Math.min(end / audioEl.duration * 100,100)
    progressEl.style.setProperty('--buffered',`${percent}%`)
}

progressEl.addEventListener('input',()=> {
    changeProgress(progressEl.value)
})

progressEl.addEventListener('change',()=> {
    changeProgress(progressEl.value)
})

// ====================音量控制==================== //

/*
 * fn：切换音量图标
 * des：按 isMuted 在喇叭图标与静音图标之间切换显示
 * type：private
 * param：无
 * return：无
 * history：2026-12-29 创建，替代原先散落在 setMuted 里的图标切换
 */
function changeVolIcon() {
    if(audioEl.muted) {
        volIconEl.style.display = 'none'
        volMuteEl.style.display = 'flex'
    }
    else {
        volIconEl.style.display = 'flex'
        volMuteEl.style.display = 'none'
    }
}

/*
 * fn：设置音量
 * des：把滑块上的 0~100 换算成 0~1 后写入 audio，并按是否为 0 同步静音图标
 * type：private
 * param：_vol 目标音量，取值 0~100
 * return：无
 * history：
 *   - 2026-12-27 创建，写入音量并刷新音量文本
 *   - 2026-12-29 移除音量文本刷新，改用 volume 滑块的值判断
 *   - 2026-12-29 新增静音状态判断，音量为 0 时切换静音图标
 *   - 2026-12-29 判断条件由字符串比较改为 Number 转换后严格比较
 *   - 2026-12-31 恢复音量文本刷新，写入 .vol-value
 */
function changeVol(_vol) {
    audioEl.volume = _vol / 100
    audioEl.muted = Number(_vol) === 0
    volValueEl.innerHTML = `${Math.round(_vol)}%`
    changeVolIcon()
}

/*
 * fn：静音
 * des：在静音与恢复之间切换，静音时记住当前音量并把滑块归零，恢复时回到上次音量
 * type：private
 * param：无
 * return：无
 * history：
 *   - 2026-12-29 创建，音量为 0 时单向静音
 *   - 2026-12-29 改为静音与恢复双向切换，并抽出 changeVolIcon 统一图标
 */
function setMuted() {
    audioEl.muted = !audioEl.muted    
    if(audioEl.muted) {
        lastVol = audioEl.volume
        volEl.value = 0
        volValueEl.innerHTML = '0%'
    }
    else {
        audioEl.volume = lastVol
        volEl.value = lastVol * 100
        volValueEl.innerHTML = `${Math.round(lastVol * 100)}%`
    }
    changeVolIcon()
}

volEl.addEventListener('input',()=> {
    changeVol(volEl.value)
})

volEl.addEventListener('change',()=> {
    changeVol(volEl.value)
})

volIconEl.addEventListener('click',()=> {
    setMuted()
})

volMuteEl.addEventListener('click',()=> {
    setMuted()
})

// ====================倍速控制==================== //

/*
 * fn：设置倍速
 * des：把滑块上的 0.5~2 写入 playbackRate，刷新倍速文本，非 1 倍时高亮
 * type：private
 * param：_rate 目标倍速，取值 0.5~2
 * return：无
 * history：2026-12-31 创建，改为滑块后补齐文本刷新与高亮
 */
function changeRate(_rate) {
    audioEl.playbackRate = Number(_rate)
    speedValueEl.innerHTML = `${_rate}x`
}

speedEl.addEventListener('input',()=> {
    changeRate(speedEl.value)
})

speedEl.addEventListener('change',()=> {
    changeRate(speedEl.value)
})

speedTextEl.addEventListener('click',()=> {
    changeRate(1)
    speedEl.value = 1
})

// ====================歌曲列表==================== //
/*
 * fn：列表项模板
 * des：生成单条列表项的结构，data-id 记录该歌曲在 musicList 中的下标
 * type：private
 * param：
 *   - id 歌曲名
 *   - artist 演唱者
 *   - _index 歌曲在 musicList 中的下标，加下划线避免与全局 index 撞名
 * return：列表项的 HTML 字符串
 * history：2026-12-28 创建，输出带 data-id 的列表项结构
 */
function listItemView(id,artist,_index) {
    return `
    <div class='list-item' data-id='${_index}'>
        <span class='list-name'>${id}</span>
        <span class='list-artist'>${artist}</span>
    </div>
    `
}

/*
 * fn：高亮当前歌曲
 * des：按 index 给对应的列表项加上 active 类，其余项移除
 * type：private
 * param：无
 * return：无
 * history：2026-12-29 创建，按 index 与 data-id 对比决定高亮项
 */
function listItemActive() {
    let items = listAreaEl.querySelectorAll('.list-item')
    for(let i = 0; i < items.length; i++) {
        items[i].classList.toggle('list-item-active',Number(items[i].dataset.id) === index)
    }
}

/*
 * fn：渲染歌曲列表
 * des：遍历 musicList 拼出全部列表项，一次性写入列表容器
 * type：private
 * param：无
 * return：无
 * history：2026-12-28 创建，遍历 musicList 拼出全部列表项
 */
function listViewInit() {
    let listHtml = ''
    for(let i = 0; i < musicList.length; i++) {
        listHtml += listItemView(musicList[i].id,musicList[i].artist,i)
    }
    listAreaEl.innerHTML = listHtml
}

// ====================键盘控制==================== //
/*
 * fn：键盘快捷键
 * des：空格播放暂停、左右调进度、上下调音量、N 下一首、P 上一首
 * type：private
 * param：无（事件对象通过 arguments[0] 读取）
 * return：无
 * history：
 *   - 2026-12-29 创建，空格播放暂停、左右调进度、上下调音量、N 与 P 切歌
 *   - 2026-12-29 空格与上下键补 preventDefault，避免与滑块默认步进叠加
 *   - 2026-12-29 音量按键改以滑块值 0~100 为基数，修正单位混用
 */
function keyEvent() {
    let event = arguments[0]
    // console.log(event)

    switch(event.code) {
        case 'Space': 
            event.preventDefault()
            changeStatus()
            break
        case 'ArrowLeft':
            changeProgress(checkParam(Number(audioEl.currentTime)-5,0,audioEl.duration))
            break
        case 'ArrowRight':
            changeProgress(checkParam(Number(audioEl.currentTime)+5,0,audioEl.duration))
            break
        case 'ArrowUp':
            event.preventDefault()
            volEl.value = checkParam(Number(volEl.value)+5,0,100)
            changeVol(volEl.value)
            break
        case 'ArrowDown':
            event.preventDefault()
            volEl.value = checkParam(Number(volEl.value)-5,0,100)
            changeVol(volEl.value)
            break
        case 'KeyN':
            nextMusicEvent()
            break
        case 'KeyP':
            prevMusicEvent()
            break
    }
}

document.onkeydown = keyEvent
// ====================音乐及其数据初始化==================== //
/*
 * fn：初始化播放器
 * des：按当前 index 同步封面、音频地址、歌名、作者与专辑文本，并把进度与音量复位到实际状态
 * type：private
 * param：无
 * return：无
 * history：
 *   - 2026-12-27 歌曲初始化时，渲染当前歌曲的封面、作者、进度数值，把歌曲路径交给src属性
 *   - 2026-12-29 增加歌名与专辑文本渲染，末尾接入系统媒体元数据同步(移动端适配)
 */
function musicInit() {
    infoCoverEl.src = musicList[index].cover
    infoNameEl.innerHTML = `歌名:${musicList[index].id}`
    infoArtistEl.innerHTML = `作者:${musicList[index].artist}`
    infoAlbumEl.innerHTML = `专辑:${musicList[index].album}`
    progressEl.value = 0
    progressEl.style.setProperty('--buffered','0%')
    // 轮换到已预载的元素时 loadedmetadata 早已触发过，这里补同步一次时长与缓冲
    if(audioEl.duration) {
        progressEl.max = audioEl.duration
        renderPreloadProgress()
    }
    volEl.value = audioEl.volume * 100
    volValueEl.innerHTML = `${Math.round(audioEl.volume * 100)}%`
    progressValueEl.innerHTML = `${formatTime(audioEl.currentTime)}/${musicList[index].duration}`
    speedValueEl.innerHTML = `${audioEl.playbackRate}x`
    mediaMetadataInit()
}


/*
 * fn：同步媒体元数据
 * des：把当前歌曲的歌名、作者、专辑与封面推给系统媒体控制栏
 * type：private
 * param：无
 * return：无
 * history：2026-12-29 创建，供移动端通知栏与锁屏显示歌曲信息
 */
function mediaMetadataInit() {
    navigator.mediaSession.metadata = new MediaMetadata({
        title: musicList[index].id,
        artist: musicList[index].artist,
        album: musicList[index].album,
        artwork: [
            { src: musicList[index].cover, sizes: '512x512', type: 'image/jpeg' },
        ],
    })
}

/*
 * fn：注册媒体按键
 * des：把系统媒体控制栏的播放、暂停、上一首、下一首与快进快退接到已有函数上
 * type：private
 * param：无
 * return：无
 * history：
 *   - 2026-12-29 创建，接管系统媒体按键
 *   - 2026-12-31 play/pause 回调去掉 isPlaying 与手动切图标，交给音频事件同步
 */
function mediaActionInit() {
    navigator.mediaSession.setActionHandler('play',()=>{
        audioEl.play().catch(()=> {})
    })
    navigator.mediaSession.setActionHandler('pause',()=>{
        audioEl.pause()
    })
    navigator.mediaSession.setActionHandler('previoustrack',prevMusicEvent)
    navigator.mediaSession.setActionHandler('nexttrack',nextMusicEvent)
    navigator.mediaSession.setActionHandler('seekbackward',()=>{
        changeProgress(checkParam(Number(audioEl.currentTime)-10,0,audioEl.duration))
    })
    navigator.mediaSession.setActionHandler('seekforward',()=>{
        changeProgress(checkParam(Number(audioEl.currentTime)+10,0,audioEl.duration))
    })
}

// ====================错误处理==================== //

/*
 * fn：音频错误处理
 * des：音频加载或解码失败时按 MediaError.code 给出原因，并自动跳到下一首
 * type：private
 * param：event 音频元素的 error 事件对象
 * return：无
 * history：
 *   - 2026-12-31 创建，处理资源缺失与格式不支持
 *   - 2026-12-31 错误信息改为通过 toast 提示
 */
function audioErrorEvent(event) {
    let message = '未知错误'
    const code = audioEl.error ? audioEl.error.code : 0

    if(code === 1) {
        message = '加载被中断'
    }
    else if(code === 2) {
        message = '网络错误'
    }
    else if(code === 3) {
        message = '音频解码失败'
    }
    else if(code === 4) {
        message = '音频不存在或格式不支持'
    }

    console.error(`播放失败：${message} - ${musicList[index].path}`)
    toastOpen('error', `播放失败:${message}`)

    // 资源缺失时直接跳下一首；网络或解码问题先不动，避免死循环
    if(code === 4 && musicList.length > 1) {
        nextMusicEvent()
    }
}

// ====================熄屏续播（双 audio 轮换）==================== //
// 当前在播的元素与预载下一首的备用元素，切歌时两者互换角色
let audioEl = audioMainEl
let preloadAudioEl = audioStandbyEl
// 备用元素里预载歌曲的下标，随机模式取下一首时沿用，保证与预载一致
let preloadIndex = -1

/*
 * fn：轮换 audio 元素
 * des：备用元素里正好是目标曲时互换两个元素并继承播放参数，否则返回 false 交给调用方重新加载
 * type：private
 * param：_path 要播放的音频路径
 * return：true 已轮换到预载元素，false 未命中预载
 * history：2026-12-31 创建，从 changeMusic 中抽出轮换分支
 */
function audioRotate(_path) {
    if(preloadAudioEl.dataset.path !== _path) {
        return false
    }

    const oldEl = audioEl
    audioEl = preloadAudioEl
    preloadAudioEl = oldEl
    // 音量、静音、倍速、循环属于元素私有属性，换元素时要搬过去
    audioEl.volume = oldEl.volume
    audioEl.muted = oldEl.muted
    audioEl.playbackRate = oldEl.playbackRate
    audioEl.loop = oldEl.loop
    audioEl.currentTime = 0
    oldEl.pause()
    return true
}

/*
 * fn：预载下一首
 * des：算好下一首的下标，交给备用 audio 元素以 auto 预加载，当前曲结束后可直接轮换
 * type：private
 * param：无
 * return：无
 * history：2026-12-31 创建，配合双 audio 元素解决熄屏切歌重新加载的问题
 */
function preloadNext() {
    // 原生 loop 会自己循环当前曲，不需要预载下一首
    if(audioEl.loop) {
        preloadIndex = -1
        preloadAudioEl.dataset.path = ''
        return
    }

    let nextIndex
    if(mode === 'random') {
        nextIndex = preloadIndex >= 0 ? preloadIndex : randomIndex()
    }
    else {
        nextIndex = index + 1
        if(nextIndex > musicList.length - 1) {
            nextIndex = 0
        }
    }

    const path = musicList[nextIndex].path
    preloadIndex = nextIndex
    // 备用元素已经是这首歌时不再重复赋值 src，避免打断加载
    if(preloadAudioEl.dataset.path === path) {
        return
    }
    preloadAudioEl.preload = 'auto'
    preloadAudioEl.dataset.path = path
    preloadAudioEl.src = path
}

/*
 * fn：绑定音频事件
 * des：两个 audio 元素共用一套事件，只有当前在播的 audioEl 触发才处理，避免预载元素干扰界面
 * type：private
 * param：_audio 要绑定事件的 audio 元素
 * return：无
 * history：2026-12-31 创建，配合双 audio 轮换统一绑定 play/pause/ended/error 等事件
 */
function audioEventsInit(_audio) {
    _audio.addEventListener('play',()=> {
        if(_audio !== audioEl) return
        playIconEl.style.display = 'none'
        pauseIconEl.style.display = 'flex'
        if('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'playing'
        }
        if(!preloadAudioEl.dataset.path) {
            preloadNext()
        }
    })

    _audio.addEventListener('pause',()=> {
        if(_audio !== audioEl) return
        playIconEl.style.display = 'flex'
        pauseIconEl.style.display = 'none'
        if('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'paused'
        }
    })

    _audio.addEventListener('loadedmetadata',()=> {
        if(_audio !== audioEl) return
        progressEl.max = audioEl.duration
        renderPreloadProgress()
    })

    _audio.addEventListener('timeupdate',()=> {
        if(_audio !== audioEl) return
        updateProgress()

        // 熄屏后 ended 来不及触发：后台 + 触屏设备时，趁声音还在播提前切到已预载的下一首
        if(document.hidden && coarsePointer.matches && !audioEl.loop && !audioEl.paused && audioEl.duration) {
            const remain = audioEl.duration - audioEl.currentTime
            if(remain > 0 && remain <= 1.5) {
                nextMusicEvent()
            }
        }
    })

    _audio.addEventListener('progress',()=> {
        if(_audio !== audioEl) return
        renderPreloadProgress()
    })

    _audio.addEventListener('ended',()=> {
        if(_audio !== audioEl) return
        nextMusicEvent()
    })

    _audio.addEventListener('error',(event)=> {
        if(_audio !== audioEl) return
        audioErrorEvent(event)
    })
}

// ====================设置面板==================== //
setBtnEl.addEventListener('click',()=> {
    setAreaEl.showModal()
})

setCloseEl.addEventListener('click',()=> {
    setAreaEl.close()
})

// ====================启动==================== //

audioEventsInit(audioEl)
audioEventsInit(preloadAudioEl)
audioEl.src = musicList[index].path
mediaActionInit()
musicInit()
listViewInit()
listItemActive()
changeModeIcon()
