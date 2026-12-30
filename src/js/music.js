// ====================选择器组==================== //
const audioEl = document.querySelector('.audio')
const progressEl = document.querySelector('.progress-el')
const volEl = document.querySelector('.vol-el')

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

const volIconEl = document.querySelector('.vol-icon')
const volMuteEl = document.querySelector('.vol-mute')
const playIconEl = document.querySelector('.play-icon')
const pauseIconEl = document.querySelector('.pause-icon')

// ====================全局状态==================== //

let index = 0
let lastVol = 1
let isPlaying = false
let isMuted = false
let mode = 'index'
const modeList = ['index','loop','random']
// ====================歌曲播放暂停==================== //

/*
 * fn：切换播放图标
 * des：按 isPlaying 状态在播放图标与暂停图标之间切换显示
 * type：private
 * param：无
 * return：无
 * history：2026-12-27 按 isPlaying 切换播放与暂停两个图标
 */
function changeStatusIcon() {
    if(isPlaying) {
        playIconEl.style.display = 'none'
        pauseIconEl.style.display = 'flex'
    }
    else {
        playIconEl.style.display = 'flex'
        pauseIconEl.style.display = 'none'
    }    
}

/*
 * fn：播放或暂停
 * des：按 isPlaying 决定调用 play 还是 pause，切换后同步按钮图标
 * type：private
 * param：无
 * return：无
 * history：2026-12-27 按 isPlaying 调用 play 或 pause 并同步图标
 */
function changeStatus() {
    if(isPlaying) {
        audioEl.pause()
        isPlaying = !isPlaying
        changeStatusIcon()
    }
    else {
        audioEl.play()
        isPlaying = !isPlaying
        changeStatusIcon()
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
 */
function changeMusic() {
    musicInit()
    audioEl.play()
    isPlaying = true
    changeStatusIcon()
    listItemActive()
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
    if(mode === 'index') {
        index -= 1
        if(index < 0) {
            index = musicList.length - 1
        }
    }
    else if(mode === 'random'){
        index = randomIndex()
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
    if(mode==='index') {
        index += 1
        if(index>musicList.length-1) {
            index = 0
        }
    }
    else if(mode === 'random') {
        index = randomIndex()
    }
    changeMusic()
}

controlPrevEl.addEventListener('click',()=> {
    if(mode === 'loop') {
        index -= 1
        if(index < 0) {
            index = musicList.length - 1
        }
    }
    prevMusicEvent()
})

controlNextEl.addEventListener('click',()=> {
    if(mode === 'loop') {
        index += 1
        if(index>musicList.length-1) {
            index = 0
        }        
    }    
    nextMusicEvent()
})

audioEl.addEventListener('ended',()=> {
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

audioEl.addEventListener('loadedmetadata',()=> {
    progressEl.max = audioEl.duration
})

audioEl.addEventListener('timeupdate',()=> {
    updateProgress()
})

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
    if(isMuted) {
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
 */
function changeVol(_vol) {
    audioEl.volume = _vol / 100
    if(Number(_vol) === 0) {
        isMuted = true
    }
    else {
        isMuted = false
    }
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
    isMuted = !isMuted
    if(audioEl.volume > 0) {
        lastVol = audioEl.volume
        audioEl.volume = 0
        volEl.value = 0
    }
    else {
        audioEl.volume = lastVol
        volEl.value = lastVol * 100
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
    audioEl.src = musicList[index].path
    infoCoverEl.src = musicList[index].cover
    infoNameEl.innerHTML = `歌名:${musicList[index].id}`
    infoArtistEl.innerHTML = `作者:${musicList[index].artist}`
    infoAlbumEl.innerHTML = `专辑:${musicList[index].album}`
    progressEl.value = 0
    volEl.value = audioEl.volume * 100
    progressValueEl.innerHTML = `${formatTime(audioEl.currentTime)}/${musicList[index].duration}`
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
 * history：2026-12-29 创建，接管系统媒体按键
 */
function mediaActionInit() {
    navigator.mediaSession.setActionHandler('play',()=>{
        audioEl.play()
        isPlaying = true
        changeStatusIcon()
    })
    navigator.mediaSession.setActionHandler('pause',()=>{
        audioEl.pause()
        isPlaying = false
        changeStatusIcon()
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

// ====================启动==================== //

mediaActionInit()
musicInit()
listViewInit()
listItemActive()
changeModeIcon()
