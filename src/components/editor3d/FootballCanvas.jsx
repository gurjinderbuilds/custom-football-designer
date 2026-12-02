import { useEffect, useRef, useState, useImperativeHandle, forwardRef, useCallback } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import gsap from 'gsap'
import { Loader2, AlertTriangle } from 'lucide-react'
import { useCustomization } from '../../context/CustomizationContext'

// Helper to normalize panel UVs to [0, 1] preserving aspect ratio
function normalizePanelUVs(geometry) {
  if (!geometry.attributes.uv) return
  const uv = geometry.attributes.uv
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i)
    const v = uv.getY(i)
    if (u < minU) minU = u
    if (u > maxU) maxU = u
    if (v < minV) minV = v
    if (v > maxV) maxV = v
  }
  const rangeU = maxU - minU
  const rangeV = maxV - minV
  const maxRange = Math.max(rangeU, rangeV) || 1
  const offsetU = (maxRange - rangeU) / 2
  const offsetV = (maxRange - rangeV) / 2

  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i)
    const v = uv.getY(i)
    const nu = (u - minU + offsetU) / maxRange
    const nv = (v - minV + offsetV) / maxRange
    uv.setXY(i, nu, nv)
  }
  uv.needsUpdate = true
}

const MATERIAL_FINISH_PROPS = {
  matte: { roughness: 0.72, metalness: 0.02 },
  glossy: { roughness: 0.14, metalness: 0.12 },
  leather: { roughness: 0.36, metalness: 0.05 }
}

const FootballCanvas = forwardRef(function FootballCanvas(
  {
    isAutoRotating = true,
    isWireframe = false,
    modelUrl = '/models/circle-soccer-concave.glb',
    showHint = true
  },
  ref
) {
  const {
    PANELS_DATA,
    selectedPanels,
    togglePanel,
    uploadedImage,
    imageFit,
    colorSettings,
    materialFinish
  } = useCustomization()

  const containerRef = useRef(null)
  const sceneRef = useRef(null)
  const rendererRef = useRef(null)
  const cameraRef = useRef(null)
  const controlsRef = useRef(null)
  const panelsMapRef = useRef(new Map())
  const seamsMeshRef = useRef(null)
  const activeTextureRef = useRef(null)

  const togglePanelRef = useRef(togglePanel)
  togglePanelRef.current = togglePanel
  const panelsDataRef = useRef(PANELS_DATA)
  panelsDataRef.current = PANELS_DATA

  // Compute aspect-aware camera distance so full football fits on portrait mobile screens
  const getFitDistance = useCallback((aspect) => {
    if (!aspect || aspect >= 1) return 7.5
    return Math.min(15, 7.5 / Math.max(aspect, 0.45))
  }, [])

  // Default fully zoomed out position: z = 7.5 (scaled on portrait)
  const initialCamPosRef = useRef(new THREE.Vector3(0, 0.3, 7.5))
  const isAutoRotatingRef = useRef(isAutoRotating)
  isAutoRotatingRef.current = isAutoRotating

  const [loading, setLoading] = useState(true)
  const [loadProgress, setLoadProgress] = useState(0)
  const [error, setError] = useState(null)
  const [hoveredPanelInfo, setHoveredPanelInfo] = useState(null)

  const pulsePanelMesh = useCallback((panelId) => {
    const mesh = panelsMapRef.current.get(panelId)
    if (!mesh) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(
      mesh.scale,
      { x: 1.03, y: 1.03, z: 1.03 },
      { x: 1, y: 1, z: 1, duration: 0.28, ease: 'power2.out' }
    )
  }, [])

  // Expose imperative methods to parent via ref
  useImperativeHandle(ref, () => ({
    zoomIn: () => {
      if (!cameraRef.current || !controlsRef.current) return
      const target = controlsRef.current.target
      const dir = new THREE.Vector3().subVectors(cameraRef.current.position, target)
      const nextDist = Math.max(3.2, dir.length() * 0.84)
      const nextPos = dir.normalize().multiplyScalar(nextDist).add(target)
      gsap.to(cameraRef.current.position, {
        x: nextPos.x,
        y: nextPos.y,
        z: nextPos.z,
        duration: 0.4,
        ease: 'power2.out',
        onUpdate: () => controlsRef.current?.update()
      })
    },
    zoomOut: () => {
      if (!cameraRef.current || !controlsRef.current) return
      const target = controlsRef.current.target
      const dir = new THREE.Vector3().subVectors(cameraRef.current.position, target)
      const nextDist = Math.min(18, dir.length() * 1.2)
      const nextPos = dir.normalize().multiplyScalar(nextDist).add(target)
      gsap.to(cameraRef.current.position, {
        x: nextPos.x,
        y: nextPos.y,
        z: nextPos.z,
        duration: 0.4,
        ease: 'power2.out',
        onUpdate: () => controlsRef.current?.update()
      })
    },
    rotateLeft: () => {
      if (!controlsRef.current) return
      controlsRef.current.autoRotate = false
      const offset = 0.25
      const cam = cameraRef.current
      const target = controlsRef.current.target
      const x = cam.position.x - target.x
      const z = cam.position.z - target.z
      cam.position.x = target.x + x * Math.cos(offset) - z * Math.sin(offset)
      cam.position.z = target.z + x * Math.sin(offset) + z * Math.cos(offset)
      controlsRef.current.update()
    },
    rotateRight: () => {
      if (!controlsRef.current) return
      controlsRef.current.autoRotate = false
      const offset = -0.25
      const cam = cameraRef.current
      const target = controlsRef.current.target
      const x = cam.position.x - target.x
      const z = cam.position.z - target.z
      cam.position.x = target.x + x * Math.cos(offset) - z * Math.sin(offset)
      cam.position.z = target.z + x * Math.sin(offset) + z * Math.cos(offset)
      controlsRef.current.update()
    },
    rotateUp: () => {
      if (!controlsRef.current) return
      controlsRef.current.autoRotate = false
      cameraRef.current.position.y += 0.35
      controlsRef.current.update()
    },
    rotateDown: () => {
      if (!controlsRef.current) return
      controlsRef.current.autoRotate = false
      cameraRef.current.position.y = Math.max(-1.5, cameraRef.current.position.y - 0.35)
      controlsRef.current.update()
    },
    resetCamera: () => {
      if (!cameraRef.current || !controlsRef.current) return
      gsap.to(cameraRef.current.position, {
        x: initialCamPosRef.current.x,
        y: initialCamPosRef.current.y,
        z: initialCamPosRef.current.z,
        duration: 0.75,
        ease: 'power3.inOut',
        onUpdate: () => controlsRef.current?.update()
      })
      controlsRef.current.target.set(0, 0, 0)
    },
    setPreset: (preset) => {
      if (!cameraRef.current || !controlsRef.current) return
      const dist = getFitDistance(cameraRef.current.aspect)
      const presets = {
        front: { x: 0, y: 0.3, z: dist },
        back: { x: 0, y: 0.3, z: -dist },
        top: { x: 0, y: dist, z: 0.6 },
        side: { x: dist, y: 0.25, z: 0.2 }
      }
      const targetPos = presets[preset]
      if (!targetPos) return
      if (preset !== 'front') {
        controlsRef.current.autoRotate = false
      }
      gsap.to(cameraRef.current.position, {
        x: targetPos.x,
        y: targetPos.y,
        z: targetPos.z,
        duration: 0.75,
        ease: 'power3.inOut',
        onUpdate: () => controlsRef.current?.update()
      })
    },
    focusPanel: (panelId) => {
      const mesh = panelsMapRef.current.get(panelId)
      if (!mesh || !cameraRef.current || !controlsRef.current) return
      controlsRef.current.autoRotate = false
      const box = new THREE.Box3().setFromObject(mesh)
      const center = new THREE.Vector3()
      box.getCenter(center)
      if (center.lengthSq() < 0.001) return
      const currentDist = cameraRef.current.position.length() || 6.5
      const next = center.clone().normalize().multiplyScalar(Math.min(Math.max(currentDist, 4.8), 6.8))
      gsap.to(cameraRef.current.position, {
        x: next.x,
        y: next.y,
        z: next.z,
        duration: 0.75,
        ease: 'power3.inOut',
        onUpdate: () => controlsRef.current?.update()
      })
    },
    captureScreenshot: () => {
      if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return null
      rendererRef.current.render(sceneRef.current, cameraRef.current)
      return rendererRef.current.domElement.toDataURL('image/png')
    }
  }))

  // Apply colors, material finish & textures to all 32 panel meshes
  const applyPanelMaterials = useCallback(() => {
    const panelsMap = panelsMapRef.current
    if (panelsMap.size === 0) return

    const tex = activeTextureRef.current
    const finish = MATERIAL_FINISH_PROPS[materialFinish] || MATERIAL_FINISH_PROPS.leather

    panelsMap.forEach((mesh, panelId) => {
      const mat = mesh.material
      if (!mat) return

      const isSelected = selectedPanels.includes(panelId)
      const isHex = panelId.includes('hexagon')

      if (isSelected) {
        if (tex) {
          mat.color.set('#ffffff')
          mat.map = tex
        } else {
          // Highlight selected panels with electric lime accent (#C6F36A)
          mat.color.set('#c6f36a')
          mat.map = null
        }
        mat.roughness = Math.max(0.12, finish.roughness - 0.05)
        mat.metalness = finish.metalness
      } else {
        mat.map = null
        mat.color.set(isHex ? colorSettings.hexagonColor : (colorSettings.pentagonColor || colorSettings.circleColor))
        mat.roughness = finish.roughness
        mat.metalness = finish.metalness
      }
      mat.needsUpdate = true
    })

    // Update seams color
    if (seamsMeshRef.current && seamsMeshRef.current.material) {
      seamsMeshRef.current.material.color.set(colorSettings.seamsColor)
      seamsMeshRef.current.material.needsUpdate = true
    }
  }, [selectedPanels, colorSettings, materialFinish])

  // Update OrbitControls autoRotate prop
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = isAutoRotating
    }
  }, [isAutoRotating])

  // Update wireframe mode
  useEffect(() => {
    panelsMapRef.current.forEach((mesh) => {
      if (mesh.material) {
        mesh.material.wireframe = isWireframe
      }
    })
  }, [isWireframe])

  const applyPanelMaterialsRef = useRef(applyPanelMaterials)
  applyPanelMaterialsRef.current = applyPanelMaterials

  // Load / Update active Texture from uploadedImage
  useEffect(() => {
    if (!uploadedImage || !uploadedImage.url) {
      if (activeTextureRef.current) {
        activeTextureRef.current.dispose()
        activeTextureRef.current = null
      }
      applyPanelMaterialsRef.current()
      return
    }

    const loader = new THREE.TextureLoader()
    loader.load(
      uploadedImage.url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.wrapS = THREE.ClampToEdgeWrapping
        tex.wrapT = THREE.ClampToEdgeWrapping
        tex.minFilter = THREE.LinearMipmapLinearFilter
        tex.generateMipmaps = true

        if (activeTextureRef.current) {
          activeTextureRef.current.dispose()
        }
        activeTextureRef.current = tex
        applyPanelMaterialsRef.current()
      },
      undefined,
      (err) => console.error('Error loading texture:', err)
    )
  }, [uploadedImage, imageFit])

  useEffect(() => {
    applyPanelMaterials()
  }, [applyPanelMaterials])

  // Scene Setup
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth
    const height = container.clientHeight

    // Scene
    const scene = new THREE.Scene()
    sceneRef.current = scene

    // Camera - Scaled to fit full football on both landscape and portrait screens
    const aspect = width / (height || 1)
    const fitDist = getFitDistance(aspect)
    const camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 100)
    camera.position.set(0, 0.3, fitDist)
    cameraRef.current = camera
    initialCamPosRef.current.copy(camera.position)

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1

    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.autoRotate = isAutoRotatingRef.current
    controls.autoRotateSpeed = 1.4
    controls.minDistance = 3.2
    controls.maxDistance = 18
    controls.enablePan = false
    controlsRef.current = controls

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8)
    keyLight.position.set(4, 5, 4)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = 2048
    keyLight.shadow.mapSize.height = 2048
    keyLight.shadow.bias = -0.0001
    const d = 3.0
    keyLight.shadow.camera.left = -d
    keyLight.shadow.camera.right = d
    keyLight.shadow.camera.top = d
    keyLight.shadow.camera.bottom = -d
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 1.2)
    rimLight.position.set(-4, 3, -4)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight(0xfff7ed, 0.5)
    fillLight.position.set(-3, 1, 3)
    scene.add(fillLight)

    // Soft ground contact shadow plane
    const shadowGeo = new THREE.PlaneGeometry(6, 6)
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.16 })
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat)
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = -2.13
    shadowPlane.receiveShadow = true
    scene.add(shadowPlane)

    // Load Model
    const loader = new GLTFLoader()
    setLoading(true)
    setError(null)

    loader.load(
      modelUrl,
      (gltf) => {
        const root = gltf.scene

        // Center model geometry
        const bbox = new THREE.Box3().setFromObject(root)
        const center = new THREE.Vector3()
        bbox.getCenter(center)
        root.position.sub(center)

        const radius = bbox.getSize(new THREE.Vector3()).length() / 2
        shadowPlane.position.y = -radius - 0.03

        // Populate panelsMap
        const map = new Map()
        root.traverse((child) => {
          if (child.isMesh && child.name.startsWith('panel_')) {
            child.castShadow = true
            child.receiveShadow = true
            normalizePanelUVs(child.geometry)
            child.material = child.material.clone()
            map.set(child.name, child)
          } else if (child.name === '__seams') {
            seamsMeshRef.current = child
            if (child.material) {
              child.material = child.material.clone()
            }
          }
        })

        panelsMapRef.current = map
        scene.add(root)
        setLoading(false)

        // Initial application of colors and textures
        applyPanelMaterialsRef.current()
      },
      (xhr) => {
        if (xhr.total > 0) {
          setLoadProgress(Math.round((xhr.loaded / xhr.total) * 100))
        }
      },
      (err) => {
        console.error('Error loading circle soccer model:', err)
        setError('Failed to load circle-soccer-concave.glb model.')
        setLoading(false)
      }
    )

    // Interactive 3D Raycasting for clicking/hovering panels
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downPos = null

    const getHitPanel = (clientX, clientY) => {
      if (panelsMapRef.current.size === 0) return null
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const meshes = Array.from(panelsMapRef.current.values())
      const intersects = raycaster.intersectObjects(meshes, false)
      return intersects.length > 0 ? intersects[0].object : null
    }

    const handlePointerMove = (e) => {
      const hit = getHitPanel(e.clientX, e.clientY)
      if (hit) {
        renderer.domElement.style.cursor = 'pointer'
        const meta = panelsDataRef.current.find((p) => p.id === hit.name)
        setHoveredPanelInfo(meta || { id: hit.name, label: hit.name, title: hit.name })
      } else {
        renderer.domElement.style.cursor = 'grab'
        setHoveredPanelInfo(null)
      }
    }

    const handlePointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY }
    }

    const handlePointerUp = (e) => {
      if (!downPos) return
      const dx = e.clientX - downPos.x
      const dy = e.clientY - downPos.y
      downPos = null
      if (Math.hypot(dx, dy) < 5) {
        const hit = getHitPanel(e.clientX, e.clientY)
        if (hit) {
          pulsePanelMesh(hit.name)
          togglePanelRef.current(hit.name)
        }
      }
    }

    const handlePointerLeave = () => {
      renderer.domElement.style.cursor = 'grab'
      setHoveredPanelInfo(null)
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)
    renderer.domElement.addEventListener('pointerup', handlePointerUp)
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave)

    // Animation Loop
    let animId
    const animate = () => {
      animId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    // Resize
    const handleResize = () => {
      if (!container || !renderer || !camera) return
      const w = container.clientWidth
      const h = container.clientHeight
      if (w === 0 || h === 0) return
      const nextAspect = w / h
      camera.aspect = nextAspect
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      initialCamPosRef.current.set(0, 0.3, getFitDistance(nextAspect))
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)

    // Cleanup
    return () => {
      ro.disconnect()
      cancelAnimationFrame(animId)
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
      renderer.domElement.removeEventListener('pointerup', handlePointerUp)
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave)
      controls.dispose()
      renderer.dispose()
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [modelUrl, pulsePanelMesh, getFitDistance])

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-transparent">
      {/* 3D Canvas */}
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#F5F5F2]/90 backdrop-blur-xs text-[#171717]">
          <Loader2 className="h-7 w-7 animate-spin text-[#171717] mb-2" />
          <p className="text-xs font-semibold">Loading 3D Match Ball</p>
          <p className="text-[11px] font-mono text-neutral-500 mt-0.5 tabular-nums">{loadProgress}%</p>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-red-50/95 p-4 text-center">
          <AlertTriangle className="h-8 w-8 text-red-500 mb-2" />
          <h3 className="text-xs font-bold text-red-900">Failed to Load Model</h3>
          <p className="mt-1 max-w-xs text-[11px] text-red-700">{error}</p>
        </div>
      )}

      {/* Camera interaction & Hover Panel ID HUD */}
      {showHint && (
        <div className="pointer-events-none absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-10 flex flex-col gap-1.5 max-w-[62%] sm:max-w-none">
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-xl bg-white/85 px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-medium text-neutral-600 backdrop-blur-md border border-black/8 shadow-2xs">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#C6F36A] ring-1 ring-[#171717]/30 shrink-0" />
            <span className="sm:hidden truncate">Orbit · Tap panel</span>
            <span className="hidden sm:inline">Drag to orbit · Click panel to select</span>
          </div>

          {hoveredPanelInfo && (
            <div className="inline-flex items-center gap-2 self-start rounded-xl bg-[#171717] px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-[11px] text-white shadow-sm">
              <span className="font-mono font-bold text-[#C6F36A]">{hoveredPanelInfo.label}</span>
              <span className="text-neutral-200 truncate">{hoveredPanelInfo.title}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
})

export default FootballCanvas
