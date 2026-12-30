## 简介

自己手写的玩具，基于webAPI

一个简单的音乐播放器，实现了如下功能:
- 音乐暂停/播放
- 音乐轮播
- 音量控制
- 进度控制
- 音乐三种模式变更(顺序播放，循环播放，随机播放)

做了一些移动端适配，可以部署在私有服务器上

自己准备媒体资源，写一份配置文件`music.config.js`，放到`src/js/`下即可

也可以只准备MP3文件，脚本读取元数据抽取封面图并生成配置文件

仅供学习参考，代码均由手写

实现步骤参考:[https://blog.cnkrru.top/posts/post-14.md](https://blog.cnkrru.top/posts/post-14.md)

最终效果:

- 桌面端
![桌面端](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-14/music-1.png)
- 移动端
![移动端](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-14/music-2.png)