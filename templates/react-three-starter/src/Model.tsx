import { useGLTF } from '@react-three/drei'

// Usage: <Model url="/models/hero.glb" /> inside <Canvas>, wrapped by the Suspense in App.tsx.
// Prepare the file first:
//   npx @gltf-transform/cli optimize source.glb public/models/hero.glb --compress meshopt --texture-compress webp
//   npx gltfjsx public/models/hero.glb --types --shadows   (generates a typed component with named nodes)
export function Model({ url, scale = 1 }: { url: string; scale?: number }) {
  const { scene } = useGLTF(url)
  scene.traverse((object) => {
    if ('isMesh' in object && object.isMesh) {
      object.castShadow = true
      object.receiveShadow = true
    }
  })
  return <primitive object={scene} scale={scale} />
}

useGLTF.preload('/models/hero.glb')
