// ====================数据源配置==================== //

// local 读取本地清单 local.music.js，remote 读取远程清单 http.music.js
const MODE = 'remote'

// ====================选择器组==================== //

const cover = document.querySelector('.cover')
const music = document.querySelector('.audio')
const musicName = document.querySelector('.music-name')
const artist = document.querySelector('.artist')
const musicAlbum = document.querySelector('.music-album')
const progress = document.querySelector('.progress')
const progressNum = document.querySelector('.progress-num')
const vol = document.querySelector('.vol')
const volIcon = document.querySelector('.vol-icon')
const volIconMuted = document.querySelector('.vol-icon-muted')
const preBtn = document.querySelector('.prevMusic')
const nextBtn = document.querySelector('.nextMusic')
const papBtn = document.querySelector('.playPause')

const playIcon = document.querySelector('.play-icon')
const pauseIcon = document.querySelector('.pause-icon')

const musicListEl = document.querySelector('.music-list')

// ====================全局状态==================== //

let currentList = []
let index = 0
let isPlay = false
let lastVol = 1
let isMuted = false

/*
 * fn:初始化播放器
 * des:按当前 index 同步封面、音频地址、歌名、作者与专辑文本，并把进度与音量复位到实际状态
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，同步封面、音频地址、作者、进度与音量
 *   - 2026-12-29 新增歌名与专辑文本渲染，移除音量文本刷新
 *   - 2026-12-29 末尾接入系统媒体元数据同步
 */
function musicInit() {
    cover.src = currentList[index].cover
    music.src = currentList[index].path
    musicName.innerHTML = `歌名:${currentList[index].id}`
    artist.innerHTML = `作者:${currentList[index].artist}`
    musicAlbum.innerHTML = `专辑:${currentList[index].album}`
    progress.value = 0
    vol.value = music.volume * 100
    progressNum.innerHTML = `${formatTime(music.currentTime)}/${currentList[index].duration}`
    mediaMetadataInit()
}

// ====================歌曲播放暂停==================== //

/*
 * fn:播放或暂停
 * des:按 isPlay 决定调用 play 还是 pause，切换后同步按钮图标
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，按 isPlay 调用 play 或 pause 并同步图标
 */
function playOrPause() {
    if(isPlay) {
        music.pause()
        isPlay = !isPlay
        changPapIcon()
    }
    else {
        music.play()
        isPlay = !isPlay
        changPapIcon()
    }
}

/*
 * fn:切换播放图标
 * des:按 isPlay 状态在播放图标与暂停图标之间切换显示
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，按 isPlay 切换播放与暂停两个图标
 */
function changPapIcon() {
    if(isPlay) {
        playIcon.style.display = 'none'
        pauseIcon.style.display = 'flex'
    }
    else {
        playIcon.style.display = 'flex'
        pauseIcon.style.display = 'none'
    }    
}

papBtn.addEventListener('click',()=> {
    playOrPause()
})

// ====================歌曲轮换==================== //
/*
 * fn:切换歌曲
 * des:按已经改好的 index 重新初始化播放器，并直接开始播放
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，初始化后直接播放
 *   - 2026-12-29 末尾接入列表高亮，切歌后同步选中项
 */
function changeMusic() {
    musicInit()
    music.play()
    isPlay = true
    changPapIcon()
    listItemActive()
}

/*
 * fn:上一首
 * des:index 减一，小于 0 时绕回列表末尾，再切换歌曲
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，index 减一并在越界时绕回末尾
 */
function preMusicEvent() {
    index -= 1
    if(index < 0) {
        index = currentList.length - 1
    }
    changeMusic()
}

/*
 * fn:下一首
 * des:index 加一，超出末位时绕回第一首，再切换歌曲
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，index 加一并在越界时绕回第一首
 */
function nextMusicEvent() {
    index += 1
    if(index>currentList.length-1) {
        index = 0
    }
    changeMusic()
}

preBtn.addEventListener('click',()=> {
    preMusicEvent()
})

nextBtn.addEventListener('click',()=> {
    nextMusicEvent()
})

music.addEventListener('ended',()=>{
    nextMusicEvent()
})
// ====================进度控制==================== //

/*
 * fn:跳转进度
 * des:把音频播放位置设到指定秒数，并刷新进度条右侧的时间文本
 * type:private
 * param:
 *   - _progress 目标播放进度，单位为秒
 * return：无
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，写入 currentTime 并刷新右侧时间文本
 */
function changeProgress(_progress) {
    music.currentTime = Number(_progress)
    progressNum.innerHTML = `${formatTime(music.currentTime)}/${currentList[index].duration}`
}

music.addEventListener('loadedmetadata',()=> {
    progress.max = music.duration
})

music.addEventListener('timeupdate',()=> {
    progress.value = music.currentTime
    progressNum.innerHTML = `${formatTime(music.currentTime)}/${currentList[index].duration}`
})

progress.addEventListener('input',()=> {
    changeProgress(progress.value)
})

progress.addEventListener('change',()=> {
    changeProgress(progress.value)
})

// ====================音量控制==================== //

/*
 * fn:设置音量
 * des:把滑块上的 0~100 换算成 0~1 后写入 audio，并按是否为 0 同步静音图标
 * type:private
 * param:
 *   - _vol 目标音量，取值 0~100
 * return：无
 * date:2026-12-27
 * history:
 *   - 2026-12-27 创建，写入音量并刷新音量文本
 *   - 2026-12-29 移除音量文本刷新，改用 volume 滑块的值判断
 *   - 2026-12-29 新增静音状态判断，音量为 0 时切换静音图标
 *   - 2026-12-29 判断条件由字符串比较改为 Number 转换后严格比较
 */
function changeVol(_vol) {
    music.volume = _vol / 100
    if(Number(_vol) === 0) {
        isMuted = true
    }
    else {
        isMuted = false
    }
    changeVolIcon()
}

/*
 * fn:切换音量图标
 * des:按 isMuted 在喇叭图标与静音图标之间切换显示
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-29
 * history:
 *   - 2026-12-29 创建，替代原先散落在 setMuted 里的图标切换
 */
function changeVolIcon() {
    if(isMuted) {
        volIcon.style.display = 'none'
        volIconMuted.style.display = 'flex'
    }
    else {
        volIcon.style.display = 'flex'
        volIconMuted.style.display = 'none'
    }
}

/*
 * fn:静音
 * des:在静音与恢复之间切换，静音时记住当前音量并把滑块归零，恢复时回到上次音量
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-29
 * history:
 *   - 2026-12-29 创建，音量为 0 时单向静音
 *   - 2026-12-29 改为静音与恢复双向切换，并抽出 changeVolIcon 统一图标
 */
function setMuted() {
    isMuted = !isMuted
    if(music.volume > 0) {
        lastVol = music.volume
        music.volume = 0
        vol.value = 0
    }
    else {
        music.volume = lastVol
        vol.value = lastVol * 100
    }
    changeVolIcon()
}

vol.addEventListener('input',()=> {
    changeVol(vol.value)
})

vol.addEventListener('change',()=> {
    changeVol(vol.value)
})

volIcon.addEventListener('click',()=> {
    setMuted()
})

volIconMuted.addEventListener('click',()=> {
    setMuted()
})


// ====================歌曲列表==================== //
/*
 * fn:列表项模板
 * des:生成单条列表项的结构，data-id 记录该歌曲在 currentList 中的下标
 * type:private
 * param:
 *   - id 歌曲名
 *   - artist 演唱者
 *   - index 歌曲在 currentList 中的下标
 * return：列表项的 HTML 字符串
 * date:2026-12-28
 * history:
 *   - 2026-12-28 创建，输出带 data-id 的列表项结构
 */
function listItemView(id,artist,index) {
    return `
    <div class='list-item' data-id='${index}'>
        <span class='item-name'>${id}</span>
        <span class='item-artist'>${artist}</span>
    </div>
    `
}

/*
 * fn:渲染歌曲列表
 * des:遍历 currentList 拼出全部列表项，一次性写入列表容器
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-28
 * history:
 *   - 2026-12-28 创建，遍历 currentList 拼出全部列表项
 */
function listViewInit() {
    let listHtml = ''
    for(let i = 0; i < currentList.length; i++) {
        listHtml += listItemView(currentList[i].id,currentList[i].artist,i)
    }
    musicListEl.innerHTML = listHtml
}

/*
 * fn:点击列表项
 * des:从被点中的列表项上取回下标，改写 index 后切歌
 * type:private
 * param:
 *   - event 列表容器的点击事件对象
 * return：无
 * date:2026-12-28
 * history:
 *   - 2026-12-28 创建，通过 closest 定位列表项并切歌
 */
function listItemEvent(event) {
    let item = event.target.closest('.list-item')
    index = Number(item.dataset.id)
    changeMusic()
}

musicListEl.addEventListener('click',(event)=>{
    listItemEvent(event)
})

/*
 * fn:高亮当前歌曲
 * des:按 index 给对应的列表项加上 active 类，其余项移除
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-29
 * history:
 *   - 2026-12-29 创建，按 index 与 data-id 对比决定高亮项
 */
function listItemActive() {
    let items = musicListEl.querySelectorAll('.list-item')
    for(let i = 0; i < items.length; i++) {
        items[i].classList.toggle('list-item-active',Number(items[i].dataset.id) === index)
    }
}

// ====================键盘控制==================== //
/*
 * fn:键盘快捷键
 * des:空格播放暂停、左右调进度、上下调音量、N 下一首、P 上一首
 * type:private
 * param:
 *   - 无（事件对象通过 arguments[0] 读取）
 * return：无
 * date:2026-12-29
 * history:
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
            playOrPause()
            break
        case 'ArrowLeft':
            changeProgress(checkParam(Number(music.currentTime)-5,0,music.duration))
            break
        case 'ArrowRight':
            changeProgress(checkParam(Number(music.currentTime)+5,0,music.duration))
            break
        case 'ArrowUp':
            event.preventDefault()
            vol.value = checkParam(Number(vol.value)+5,0,100)
            changeVol(vol.value)
            break
        case 'ArrowDown':
            event.preventDefault()
            vol.value = checkParam(Number(vol.value)-5,0,100)
            changeVol(vol.value)
            break
        case 'KeyN':
            nextMusicEvent()
            break
        case 'KeyP':
            preMusicEvent()
            break
    }
}

document.onkeydown = keyEvent

// ====================系统媒体控制==================== //

/*
 * fn:同步媒体元数据
 * des:把当前歌曲的歌名、作者、专辑与封面推给系统媒体控制栏
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-29
 * history:
 *   - 2026-12-29 创建，供移动端通知栏与锁屏显示歌曲信息
 */
function mediaMetadataInit() {
    navigator.mediaSession.metadata = new MediaMetadata({
        title: currentList[index].id,
        artist: currentList[index].artist,
        album: currentList[index].album,
        artwork: [
            { src: currentList[index].cover, sizes: '512x512', type: 'image/jpeg' },
        ],
    })
}

/*
 * fn:注册媒体按键
 * des:把系统媒体控制栏的播放、暂停、上一首、下一首与快进快退接到已有函数上
 * type:private
 * param:
 *   - 无
 * return：无
 * date:2026-12-29
 * history:
 *   - 2026-12-29 创建，接管系统媒体按键
 */
function mediaActionInit() {
    navigator.mediaSession.setActionHandler('play',()=>{
        music.play()
        isPlay = true
        changPapIcon()
    })
    navigator.mediaSession.setActionHandler('pause',()=>{
        music.pause()
        isPlay = false
        changPapIcon()
    })
    navigator.mediaSession.setActionHandler('previoustrack',preMusicEvent)
    navigator.mediaSession.setActionHandler('nexttrack',nextMusicEvent)
    navigator.mediaSession.setActionHandler('seekbackward',()=>{
        changeProgress(checkParam(Number(music.currentTime)-10,0,music.duration))
    })
    navigator.mediaSession.setActionHandler('seekforward',()=>{
        changeProgress(checkParam(Number(music.currentTime)+10,0,music.duration))
    })
}

// ====================数据源加载==================== //

/*
 * fn:加载歌曲列表
 * des:MODE 为 local 时取 local.music.js，为 remote 时取 http.music.js
 * type:private
 * param:
 *   - 无
 * return：当前模式生效的歌曲列表
 * date:2026-12-29
 * history:
 *   - 2026-12-29 创建，支持 local 与 remote 两条通道
 *   - 2026-12-29 清单改为本仓库直接引入，不再远程注入脚本
 *   - 2026-12-29 改为同步返回，清单变量更名为 localList 与 httpList
 */
function loadMusicList() {
    let result = null
    if(MODE === 'local') {
        result = localList
    }
    else {
        result = httpList
    }
    return result
}

// ====================启动==================== //

currentList = loadMusicList()
mediaActionInit()
musicInit()
listViewInit()
listItemActive()
