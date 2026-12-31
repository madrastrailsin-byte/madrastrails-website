'use client'

import { useLayoutEffect } from 'react'
import { Mesh, SkinnedMesh, Texture, type Object3D } from 'three'

type Resource = { dispose(): void }
const users = new WeakMap<Resource, number>()

// GLTF clones share geometry and maps. Three attaches renderer listeners to
// those objects on upload. Release the GPU bindings on the last unmount,
// keeping the decoded image and geometry data in the loader cache for reuse.
export function useManiResources(model: Object3D) {
  useLayoutEffect(() => {
    const resources = new Set<Resource>()
    model.traverse(node => {
      if (!(node instanceof Mesh)) return
      resources.add(node.geometry)
      if (node instanceof SkinnedMesh) resources.add(node.skeleton)
      const materials = Array.isArray(node.material) ? node.material : [node.material]
      for (const material of materials) {
        resources.add(material)
        for (const value of Object.values(material)) {
          if (value instanceof Texture) resources.add(value)
        }
      }
    })

    for (const resource of resources) users.set(resource, (users.get(resource) ?? 0) + 1)
    return () => {
      for (const resource of resources) {
        const count = users.get(resource)
        if (count && count > 1) {
          users.set(resource, count - 1)
        } else {
          users.delete(resource)
          resource.dispose()
        }
      }
    }
  }, [model])
}
