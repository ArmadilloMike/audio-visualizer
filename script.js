const file = document.getElementById("file") //file uploader
const audio = document.getElementById("audio") // audio player
const canvas = document.getElementById("canvas") // where we draw stuff on
const ctx = canvas.getContext("2d") // lets us draw on the scene

file.onchange = () => { // make the function run when you upload a file
    if (!file.files.length) return //only tun if a file was selected
    
    audio.src = URL.createObjectURL(file.files[0]) //turn audio into usable data
}

let audioCtx // lets us interact with browser audio
let analyzer // audio analyzer
let data // frequency data

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext()
        
        const source = audioCtx.createMediaElementSource(audio)
        analyzer = audioCtx.createAnalyser()
        
        source.connect(analyzer)
        analyzer.connect(audioCtx.destination)
        
        analyzer.fftSize = 32768
        
        data = new Uint8Array(analyzer.frequencyBinCount)
        
        draw()
    }
    
    audioCtx.resume()
}

function draw() {
    analyzer.getByteFrequencyData(data)
    
    ctx.clearRect(0,0,canvas.width,canvas.height)
    
    const barWidth = canvas.width / data.length

    for (let i = 0; i < data.length; i++) {
        const height = data[i]
        
        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth - 1,
            height
        )
    }
    requestAnimationFrame(draw)
}