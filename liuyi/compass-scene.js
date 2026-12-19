
function createCompassScene(container) {
  if (!window.THREE) return null;
  const T = window.THREE;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.domElement.setAttribute('role', 'img');
  container.appendChild(renderer.domElement);

  const scene = new T.Scene();
  scene.background = new T.Color('#263c45');
  const camera = new T.OrthographicCamera(-5, 5, 3, -3, .1, 35);
  scene.add(new T.HemisphereLight(0xffffff, 0x697680, 2.25));
  const keyLight = new T.DirectionalLight(0xfff2dc, 2.7);
  keyLight.position.set(-4, 8, 3);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  Object.assign(keyLight.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5 });
  keyLight.shadow.normalBias = .025;
  scene.add(keyLight);

  function material(color, roughness = .62, metalness = 0) {
    return new T.MeshStandardMaterial({ color, roughness, metalness });
  }
  function mesh(parent, geometry, surface, x = 0, y = 0, z = 0) {
    const object = new T.Mesh(geometry, surface);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  const desk = mesh(scene, new T.BoxGeometry(40, .3, 40), material('#304650'), 0, -.21);
  desk.receiveShadow = true;

  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = 1024;
  textureCanvas.height = 768;
  const paperInk = textureCanvas.getContext('2d');
  paperInk.fillStyle = '#ede9de';
  paperInk.fillRect(0, 0, 1024, 768);
  paperInk.strokeStyle = '#adbbb9';
  paperInk.lineWidth = 1;
  paperInk.beginPath();
  for (let x = 16; x < 1024; x += 32) {
    paperInk.moveTo(x + .5, 0);
    paperInk.lineTo(x + .5, 768);
  }
  for (let y = 16; y < 768; y += 32) {
    paperInk.moveTo(0, y + .5);
    paperInk.lineTo(1024, y + .5);
  }
  paperInk.stroke();
  const paperTexture = new T.CanvasTexture(textureCanvas);
  paperTexture.colorSpace = T.SRGBColorSpace;
  const paper = mesh(scene, new T.PlaneGeometry(8.4, 6.3),
    new T.MeshStandardMaterial({ map: paperTexture, roughness: 1 }));
  paper.rotation.x = -Math.PI / 2;
  paper.receiveShadow = true;

  const graphite = new T.MeshBasicMaterial({ color: '#425363' });
  const blue = new T.MeshBasicMaterial({ color: '#245eae' });
  const green = new T.MeshBasicMaterial({ color: '#0c7856' });
  const orange = new T.MeshBasicMaterial({ color: '#ad491d' });
  const marker = new T.CylinderGeometry(.042, .042, .008, 24);
  const traceLayer = new T.Group();
  const extension = new T.Group();
  scene.add(traceLayer, extension);
  function stroke(parent, start, end, thickness, surface) {
    const delta = end.clone().sub(start);
    const object = mesh(parent, new T.BoxGeometry(delta.length(), .005, thickness), surface);
    object.position.copy(start).addScaledVector(delta, .5);
    object.rotation.y = -Math.atan2(delta.z, delta.x);
  }
  const onPaper = (x, z = 0) => new T.Vector3(x, .016, z);
  stroke(scene, onPaper(-3.47), onPaper(0), .014, graphite);
  stroke(scene, onPaper(-1.35), onPaper(0), .024, blue);
  for (let x = .05; x < 3.56; x += .18) {
    stroke(extension, onPaper(x), onPaper(x + .105), .014, graphite);
  }
  stroke(extension, onPaper(3.56, -.09), onPaper(3.69), .017, graphite);
  stroke(extension, onPaper(3.56, .09), onPaper(3.69), .017, graphite);

  function label(text, x, color) {
    const bitmap = document.createElement('canvas');
    bitmap.width = bitmap.height = 96;
    const pen = bitmap.getContext('2d');
    pen.font = 'bold 64px system-ui';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillStyle = color;
    pen.fillText(text, 48, 50);
    const map = new T.CanvasTexture(bitmap);
    map.colorSpace = T.SRGBColorSpace;
    const sprite = new T.Sprite(new T.SpriteMaterial({ map, depthTest: false, transparent: true }));
    sprite.position.set(x, .04, .24);
    sprite.scale.set(.37, .37, 1);
    scene.add(sprite);
    return sprite;
  }
  mesh(scene, marker, blue, -1.35, .025);
  mesh(scene, marker, blue, 0, .025);
  label('A', -1.35, '#245eae');
  label('B', 0, '#245eae');
  const cLabel = label('C', 0, '#0c7856');
  const cPoint = mesh(scene, marker, green, 0, .025);
  const result = new T.Group();
  scene.add(result);

  const compass = new T.Group();
  scene.add(compass);
  const metal = material('#b8c8d4', .3, .49);
  const darkMetal = material('#40525d', .28, .58);
  const brass = material('#dfaa52', .3, .55);
  const lacquer = material('#167481', .31, .19);
  const lead = material('#30353a');
  const axis = new T.Vector3(0, 1, 0);
  const cylinder = (top, bottom, surface, sides = 24) => {
    const object = mesh(compass, new T.CylinderGeometry(top, bottom, 1, sides), surface);
    object.castShadow = true;
    return object;
  };
  const needleArm = cylinder(.10, .067, metal, 8);
  const pencilArm = cylinder(.10, .073, metal, 8);
  const needle = cylinder(.033, .004, darkMetal);
  const pencil = cylinder(.072, .071, lacquer, 6);
  const wood = cylinder(.071, .026, material('#dfb37b'), 6);
  const pencilTip = cylinder(.026, .004, lead);
  const clamp = cylinder(.095, .095, darkMetal);
  const cap = cylinder(.084, .094, darkMetal);
  const grip = cylinder(.072, .072, lacquer, 16);
  const joint = mesh(compass, new T.SphereGeometry(.127, 24, 16), darkMetal);
  joint.castShadow = true;
  const screw = cylinder(.089, .089, brass, 16);
  const screwSlot = mesh(compass, new T.BoxGeometry(.083, .005, .014), darkMetal);

  function align(object, start, end) {
    const delta = end.clone().sub(start);
    object.position.copy(start).addScaledVector(delta, .5);
    object.scale.y = delta.length();
    object.quaternion.setFromUnitVectors(axis, delta.normalize());
  }

  let view;
  let oldProgress = null;
  let oldOpening = null;
  let oldC = null;
  function clearStrokes(layer) {
    for (const child of [...layer.children]) {
      if (child.geometry !== marker) child.geometry.dispose();
      child.removeFromParent();
    }
  }

  function update(state) {
    view = state;
    const { opening, degrees, progress, extended, marked, tilt, azimuth, zoom, visible } = state;
    const length = opening * 1.35;
    const angle = degrees * Math.PI / 180;
    const needleFoot = new T.Vector3(0, .01, 0);
    const pencilFoot = new T.Vector3(length, .01, 0);
    const hinge = new T.Vector3(length / 2, Math.sqrt(1.94 ** 2 - (length / 2) ** 2), 0);
    const needleAt = t => needleFoot.clone().lerp(hinge, t);
    const pencilAt = t => pencilFoot.clone().lerp(hinge, t);
    compass.rotation.y = -angle;
    compass.visible = visible;
    align(needleArm, needleAt(.21), hinge);
    align(pencilArm, pencilAt(.44), hinge);
    align(needle, needleFoot, needleAt(.24));
    align(pencilTip, pencilFoot, pencilAt(.057));
    align(wood, pencilAt(.057), pencilAt(.17));
    align(pencil, pencilAt(.17), pencilAt(.49));
    align(clamp, pencilAt(.38), pencilAt(.47));
    align(cap, hinge, hinge.clone().add(new T.Vector3(0, .17, 0)));
    align(grip, hinge.clone().add(new T.Vector3(0, .13, 0)), hinge.clone().add(new T.Vector3(0, .48, 0)));
    joint.position.copy(hinge);
    align(screw, hinge.clone().add(new T.Vector3(0, .05, 0)), hinge.clone().add(new T.Vector3(0, .143, 0)));
    screwSlot.position.copy(hinge).add(new T.Vector3(0, .146, 0));
    extension.visible = extended;

    if (oldProgress !== progress || oldOpening !== opening) {
      clearStrokes(traceLayer);
      const angleAt = amount => (-30 + amount * 224) * Math.PI / 180;
      const tracePoint = amount => onPaper(length * Math.cos(angleAt(amount)), length * Math.sin(angleAt(amount)));
      const pieces = Math.ceil(progress * 114);
      for (let index = 0; index < pieces; index++) {
        stroke(traceLayer, tracePoint(progress * index / pieces),
          tracePoint(progress * (index + 1) / pieces), .021, orange);
      }
      oldProgress = progress;
      oldOpening = opening;
    }

    const c = marked ? length : 0;
    if (oldC !== c) {
      clearStrokes(result);
      if (c) stroke(result, onPaper(0).setY(.024), onPaper(c).setY(.024), .031, green);
      cPoint.position.x = c;
      cLabel.position.x = c + .14;
      cPoint.visible = cLabel.visible = Boolean(c);
      oldC = c;
    }

    const pitch = tilt * Math.PI / 180;
    const heading = azimuth * Math.PI / 180;
    const target = new T.Vector3(.12, 0, .15);
    const up = new T.Vector3(Math.sin(heading), 0, -Math.cos(heading));
    camera.up.copy(up);
    camera.position.copy(target).addScaledVector(up, -12 * Math.sin(pitch));
    camera.position.y = 12 * Math.cos(pitch);
    camera.lookAt(target);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const span = Math.max(5.75, 7.7 / aspect);
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.left = -span * aspect / 2;
    camera.right = span * aspect / 2;
    if (view) update(view);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  return {
    update,
    canvas: renderer.domElement,
    pencilScreenPoint() {
      const angle = view.degrees * Math.PI / 180;
      const length = view.opening * 1.35;
      const point = new T.Vector3(length * Math.cos(angle), .012, length * Math.sin(angle)).project(camera);
      const bounds = renderer.domElement.getBoundingClientRect();
      return {
        x: bounds.left + (point.x + 1) * bounds.width / 2,
        y: bounds.top + (1 - point.y) * bounds.height / 2
      };
    },
    paperAtPointer(event) {
      const bounds = renderer.domElement.getBoundingClientRect();
      const screen = new T.Vector2(
        (event.clientX - bounds.left) / bounds.width * 2 - 1,
        1 - (event.clientY - bounds.top) / bounds.height * 2
      );
      const ray = new T.Raycaster();
      ray.setFromCamera(screen, camera);
      const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3());
      if (!hit || Math.hypot(hit.x, hit.z) < .24) return null;
      return {
        angle: Math.atan2(hit.z, hit.x) * 180 / Math.PI,
        opening: Math.hypot(hit.x, hit.z) / 1.35
      };
    },
    dispose() {
      observer.disconnect();
      scene.traverse(object => {
        object.geometry?.dispose();
        object.material?.map?.dispose();
        object.material?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    }
  };
}
