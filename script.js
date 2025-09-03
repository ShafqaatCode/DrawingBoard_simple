const canvas = document.querySelector("canvas");
const ctx = canvas.getContext('2d');

// DOM elements
const fillColor = document.querySelector('#fill-color');
const toolBtns = document.querySelectorAll('.tool');
const sizeSlider = document.querySelector("#size-slider");
const colorBtns = document.querySelectorAll(".colors .option");
const clearCanvas = document.querySelector(".clear-canvas");
const colorPicker = document.querySelector("#color-picker");
const saveImg = document.querySelector('.save-img');

// Global Variables
let prevMouseX, prevMouseY, snapshot,
    isDrawing = false,
    brushSize = 4,
    selectedTool = "brush",
    selectedColor = "#000";

// Set canvas background to white
const setCanvasBackground = () => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = selectedColor;  // Reset fill style to selected color
};

// Initialize canvas size and background on page load
window.addEventListener('load', () => {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    setCanvasBackground();
});

// Draw rectangle function
const drawRect = (e) => {
    const width = e.offsetX - prevMouseX;
    const height = e.offsetY - prevMouseY;
    if (fillColor.checked) {
        ctx.fillRect(prevMouseX, prevMouseY, width, height);
    } else {
        ctx.strokeRect(prevMouseX, prevMouseY, width, height);
    }
};

// Draw circle function
const drawCircle = (e) => {
    const radius = Math.sqrt(Math.pow(e.offsetX - prevMouseX, 2) + Math.pow(e.offsetY - prevMouseY, 2));
    ctx.beginPath();
    ctx.arc(prevMouseX, prevMouseY, radius, 0, 2 * Math.PI);
    fillColor.checked ? ctx.fill() : ctx.stroke();
};

// Draw triangle function
const drawTriangle = (e) => {
    ctx.beginPath();
    ctx.moveTo(prevMouseX, prevMouseY);
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.lineTo(2 * prevMouseX - e.offsetX, e.offsetY);
    ctx.closePath();
    fillColor.checked ? ctx.fill() : ctx.stroke();
};

// Start drawing event
const startDraw = (e) => {
    isDrawing = true;
    prevMouseX = e.offsetX;
    prevMouseY = e.offsetY;
    ctx.beginPath();
    ctx.lineWidth = brushSize;
    ctx.strokeStyle = selectedColor;
    ctx.fillStyle = selectedColor;
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
};

// Drawing event based on selected tool
const drawing = (e) => {
    if (!isDrawing) return;
    ctx.putImageData(snapshot, 0, 0);

    switch (selectedTool) {
        case 'brush':
        case 'eraser':
            ctx.strokeStyle = selectedTool === 'eraser' ? "#fff" : selectedColor;
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
            break;
        case 'rectangle':
            drawRect(e);
            break;
        case 'circle':
            drawCircle(e);
            break;
        case 'triangle':
            drawTriangle(e);
            break;
    }
};

// Update brush size
sizeSlider.addEventListener('change', () => {
    brushSize = sizeSlider.value;
});

// Tool selection logic
toolBtns.forEach(tool => {
    tool.addEventListener('click', () => {
        document.querySelector(".options .active").classList.remove("active");
        tool.classList.add('active');
        selectedTool = tool.id;
    });
});

// Color selection logic
colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelector(".options .selected").classList.remove("selected");
        btn.classList.add('selected');
        selectedColor = window.getComputedStyle(btn).getPropertyValue('background-color');
    });
});

// Color picker for custom colors
colorPicker.addEventListener('change', () => {
    colorPicker.parentElement.style.background = colorPicker.value;
    colorPicker.parentElement.click();
});

// Clear canvas
clearCanvas.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setCanvasBackground();  // Reset background after clearing
});

// Save image
saveImg.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `${Date.now()}.jpg`;
    link.href = canvas.toDataURL();
    link.click();
});

// Get the button and container elements
const fullscreenBtn = document.getElementById('fullscreen-btn');
const container = document.querySelector('.container');

fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        // If not already in fullscreen mode, request it
        container.requestFullscreen().catch(err => {
            console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
        });
    } else {
        // If already in fullscreen mode, exit it
        document.exitFullscreen();
    }
});

// Mouse events for drawing
canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', drawing);
canvas.addEventListener('mouseup', () => isDrawing = false);
