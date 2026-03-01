import React, { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'

const ImageCropper = ({ image, onCropComplete, onCancel, aspect = 1 }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1) // Empezamos en tamaño original
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)

  const onCropChange = (crop) => setCrop(crop)
  const onZoomChange = (zoom) => setZoom(zoom)

  const onCropInteractionComplete = useCallback((_croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels)
  }, [])

  const createPlaceholderAndCrop = async () => {
    try {
      const canvas = document.createElement('canvas')
      const img = new Image()
      img.src = image
      await new Promise((resolve) => (img.onload = resolve))

      const ctx = canvas.getContext('2d')
      canvas.width = 400
      canvas.height = 400

      // 🚩 PINTAMOS FONDO BLANCO (por si el logo es más chico que el cuadro)
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.drawImage(
        img,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        400,
        400
      )

      const base64Image = canvas.toDataURL('image/jpeg', 0.9)
      onCropComplete(base64Image)
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg h-80 md:h-96 bg-gray-800 rounded-3xl overflow-hidden shadow-2xl">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          onCropChange={onCropChange}
          onCropComplete={onCropInteractionComplete}
          onZoomChange={onZoomChange}
          aspect={aspect}
          restrictPosition={false} // Permite libertad de movimiento
          minZoom={0.5}             // 🚩 No alejamos tanto para no perder calidad (50%)
          maxZoom={3}               // Máximo 3x de aumento
          zoomWithScroll={true}     // Permite usar la ruedita del mouse
        />
      </div>
      
      {/* 🚩 CONTROL DE ZOOM GRADUAL */}
      <div className="w-full max-w-lg mt-8 px-6 py-4 bg-white/10 rounded-2xl backdrop-blur-md">
        <div className="flex justify-between mb-2">
          <label className="text-white text-[10px] font-black uppercase tracking-[0.2em]">Zoom Gradual</label>
          <span className="text-white text-[10px] font-bold">{Math.round(zoom * 100)}%</span>
        </div>
        <input
          type="range"
          value={zoom}
          min={0.5}   // Coincide con minZoom
          max={3}     // Coincide con maxZoom
          step={0.01} // 🚩 CLAVE: Un paso de 0.01 lo hace súper suave y preciso
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-[#6d5e4a]"
        />
      </div>
      
      <div className="mt-8 flex gap-4">
        <button 
          onClick={onCancel}
          className="px-8 py-3 bg-white/10 text-white rounded-2xl font-bold hover:bg-white/20 transition-all text-sm uppercase tracking-widest"
        >
          Cancelar
        </button>
        <button 
          onClick={createPlaceholderAndCrop}
          className="px-8 py-3 bg-[#6d5e4a] text-white rounded-2xl font-bold shadow-lg hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-widest"
        >
          Aplicar Logo
        </button>
      </div>
    </div>
  )
}

export default ImageCropper