console.log("MAIN.JS LOADED")
import * as THREE from 'three'
import { profile } from './profile.js'

/* ================= THREE.JS BACKGROUND ================= */

// Scene
const scene = new THREE.Scene()

// Camera
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
)
camera.position.z = 3

// Renderer
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
})
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

// Light
scene.add(new THREE.AmbientLight(0xffffff, 1))

// AI Sphere
const POINTS = 1200
const RADIUS = 1.1

const positions = new Float32Array(POINTS * 3)
const original = new Float32Array(POINTS * 3)

for (let i = 0; i < POINTS; i++) {
  const theta = Math.random() * Math.PI * 2
  const phi = Math.acos(2 * Math.random() - 1)

  const x = RADIUS * Math.sin(phi) * Math.cos(theta)
  const y = RADIUS * Math.sin(phi) * Math.sin(theta)
  const z = RADIUS * Math.cos(phi)

  positions[i * 3] = x
  positions[i * 3 + 1] = y
  positions[i * 3 + 2] = z

  original.set([x, y, z], i * 3)
}

const geometry = new THREE.BufferGeometry()
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

const material = new THREE.PointsMaterial({
  color: 0xcad7df,
  size: 0.025,
  transparent: true,
  opacity: 0.9
})

const sphere = new THREE.Points(geometry, material)
sphere.position.z = -0.6
scene.add(sphere)

// Mouse interaction
const mouse = { x: 0, y: 0 }
window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
})

// Deform
function deform() {
  const pos = geometry.attributes.position.array
  for (let i = 0; i < POINTS; i++) {
    const ix = i * 3
    pos[ix] += (original[ix] + mouse.x * 0.3 - pos[ix]) * 0.04
    pos[ix + 1] += (original[ix + 1] + mouse.y * 0.3 - pos[ix + 1]) * 0.04
    pos[ix + 2] += (original[ix + 2] - pos[ix + 2]) * 0.04
  }
  geometry.attributes.position.needsUpdate = true
}

// Animate
function animate() {
  sphere.rotation.y += 0.0006
  sphere.rotation.x += 0.0003
  deform()
  renderer.render(scene, camera)
  requestAnimationFrame(animate)
}
animate()

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

/* ================= AI ASSISTANT ================= */

function typeText(element, text, speed = 30) {
  element.innerText = ''
  let i = 0
  const interval = setInterval(() => {
    element.innerText += text.charAt(i)
    i++
    if (i >= text.length) clearInterval(interval)
  }, speed)
}

function generateResponse(text) {
  const msg = text.toLowerCase().trim()

  if (msg.includes('who') || msg.includes('about')) {
    return profile.summary
  }

  if (msg.includes('education') || msg.includes('study')) {
    return `I am currently pursuing ${profile.education.degree} from ${profile.education.institute}.`
  }

  if (msg.includes('project')) {
    return profile.projects
      .map(p => `${p.name}: ${p.description}`)
      .join('\n\n')
  }

  if (msg.includes('skill')) {
    return `My skills include ${profile.skills.join(', ')}.`
  }

  if (msg.includes('event') || msg.includes('webinar') || msg.includes('bootcamp')) {
    return profile.activities.join('\n• ')
  }

  if (msg.includes('certificate')) {
    return `I have certifications including:\n• ${profile.certifications.join('\n• ')}`
  }

  if (msg.includes('github')) {
    return `GitHub: ${profile.links.github}`
  }

  if (msg.includes('linkedin')) {
    return `LinkedIn: ${profile.links.linkedin}`
  }

return `I can help you learn about Tushar Singh.
Try asking about:
• education
• projects
• skills
• events & bootcamps
• certifications
• GitHub or LinkedIn`
}

// DOM Ready
window.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('aiInput')
  const output = document.getElementById('aiOutput')

  if (!input || !output) {
    console.error('AI input/output not found')
    return
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {

      const msg = input.value.trim()
      if (!msg) return

      const response = generateResponse(msg)
      typeText(output, response, 30)
      input.value = ''
    }
  })
})
  
