const file = document.getElementById("file") //file uploader
const audio = document.getElementById("audio") // audio player
const canvas = document.getElementById("canvas") // where we draw stuff on
const ctx = canvas.getContext("2d") // lets us draw on the scene
const colorPicker = document.getElementById("colorPicker") // color picker
const fileName = document.getElementById("fileName")

let barColor = colorPicker.value

colorPicker.oninput = () => { // make it update on change
    barColor = colorPicker.value
}

file.onchange = () => { // make the function run when you upload a file
    if (!file.files.length) return //only tun if a file was selected
    
    const selectedFile = file.files[0]
    audio.src = URL.createObjectURL(file.files[0]) //turn audio into usable data
    
    fileName.textContent = selectedFile.name.replace(/\.[^/.]+$/, "") // strip file extension 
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
        
        analyzer.fftSize = 256
        
        analyzer.smoothingTimeConstant = 0.85
        
        data = new Uint8Array(analyzer.frequencyBinCount)
        
        draw()
    }
    
    audioCtx.resume()
}

function draw() {
    analyzer.getByteFrequencyData(data)

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const visibleBins = Math.floor(data.length * 0.7)

    const halfWidth = canvas.width / 2
    const halfHeight = canvas.height / 2
    const barWidth = halfWidth / visibleBins
    const gap = 2
    const actualWidth = Math.max(1, barWidth - gap)
    const radius = actualWidth / 2

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
    gradient.addColorStop(0, barColor + "33")
    gradient.addColorStop(0.5, barColor)
    gradient.addColorStop(1, barColor + "33")

    ctx.fillStyle = gradient

    ctx.shadowBlur = 15
    ctx.shadowColor = barColor

    for (let i = 0; i < visibleBins; i++) {
        const height = (data[i] / 255) * halfHeight
        const totalHeight = Math.max(actualWidth, height * 2)

        ctx.beginPath()

        ctx.roundRect(
            halfWidth + (i * barWidth),
            halfHeight - (totalHeight / 2),
            actualWidth,
            totalHeight,
            radius
        )

        ctx.roundRect(
            halfWidth - ((i + 1) * barWidth) + gap,
            halfHeight - (totalHeight / 2),
            actualWidth,
            totalHeight,
            radius
        )

        ctx.fill()
    }

    ctx.shadowBlur = 0

    requestAnimationFrame(draw)
}