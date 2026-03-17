import React, { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'

const ImageCropper = ({ image, onCropComplete, onCancel, aspect = 1 }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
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
      
      // Esperamos a que la imagen cargue para poder dibujarla en el canvas
      await new Promise((resolve, reject) => {
        img.onload = resolve
        img.onerror = reject
      })

      const ctx = canvas.getContext('2d')
      
      // Definimos el tamaño del resultado (400x400 es ideal para logos)
      canvas.width = 400
      canvas.height = 400

      // 🚩 PASO CLAVE 1: Limpiar el canvas para asegurar transparencia total
      // Eliminamos el fillStyle blanco anterior para que no "pise" el canal alfa
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Dibujamos la imagen recortada según los píxeles seleccionados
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

      // 🚩 PASO CLAVE 2: Exportar como PNG
      // 'image/png' es el único que mantendrá la transparencia para el QR en el backend
      const base64Image = canvas.toDataURL('image/png')
      
      onCropComplete(base64Image)
    } catch (e) {
      console.error("Error al procesar el recorte:", e)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
      {/* Contenedor del Cropper */}
      <div className="relative w-full max-w-lg h-80 md:h-96 bg-gray-800 rounded-3xl overflow-hidden shadow-2xl">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          onCropChange={onCropChange}
          onCropComplete={onCropInteractionComplete}
          onZoomChange={onZoomChange}
          aspect={aspect}
          restrictPosition={false} 
          minZoom={0.5}             
          maxZoom={3}               
          zoomWithScroll={true}     
        />
      </div>
      
      {/* Control de Zoom */}
      <div className="w-full max-w-lg mt-8 px-6 py-4 bg-white/10 rounded-2xl backdrop-blur-md">
        <div className="flex justify-between mb-2">
          <label className="text-white text-[10px] font-black uppercase tracking-[0.2em]">Zoom Gradual</label>
          <span className="text-white text-[10px] font-bold">{Math.round(zoom * 100)}%</span>
        </div>
        <input
          type="range"
          value={zoom}
          min={0.5}
          max={3}
          step={0.01}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-[#6d5e4a]"
        />
      </div>
      
      {/* Botones de acción */}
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