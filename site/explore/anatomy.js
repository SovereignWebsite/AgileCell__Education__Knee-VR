// Coordinates in millimetres, with +y superior and +z anterior.
export const layers = {
  bones:      ['Bones', '#f5e3c6', 'femur'],
  cartilage:  ['Cartilage', '#53d5d6', 'femoral'],
  menisci:    ['Menisci', '#ffac51', 'lateral'],
  ligaments:  ['Ligaments', '#fa7061', 'acl'],
  tendons:    ['Tendons', '#b7a3ff', 'biceps']
}

export const parts = {
  femur: ['Femur', 'bones', 'The thigh bone. Its two rounded ends rest above the tibia, with the menisci between them.'],
  patella: ['Patella', 'bones', 'The kneecap slides in a groove on the front of the femur as the knee bends and straightens.'],
  tibia: ['Tibia', 'bones', 'The shin bone. Its broad upper surface meets the femur and supports the two menisci.'],
  fibula: ['Fibula', 'bones', 'The slimmer bone beside the tibia. The lateral collateral ligament attaches near its upper end.'],
  femoral: ['Femoral cartilage', 'cartilage', 'This smooth covering on the lower end of the femur helps the joint surfaces glide past each other.'],
  kneecap: ['Patellar cartilage', 'cartilage', 'The smooth surface on the back of the patella faces the groove in the femur.'],
  inner: ['Medial tibial cartilage', 'cartilage', 'A layer of articular cartilage on the inner side of the top of the tibia.'],
  outer: ['Lateral tibial cartilage', 'cartilage', 'A layer of articular cartilage on the outer side of the top of the tibia, near the fibula.'],
  lateral: ['Lateral meniscus', 'menisci', 'This curved pad of fibrocartilage sits between the femur and tibia on the outer side of the knee, near the fibula.'],
  medial: ['Medial meniscus', 'menisci', 'This C-shaped pad of fibrocartilage sits on the inner side of the tibia. Both menisci help spread the load through the knee.'],
  acl: ['Anterior cruciate ligament', 'ligaments', 'The ACL crosses the centre of the joint. It helps limit forward movement of the tibia relative to the femur.'],
  pcl: ['Posterior cruciate ligament', 'ligaments', 'The PCL crosses behind the ACL. It helps limit backward movement of the tibia relative to the femur.'],
  lcl: ['Lateral collateral ligament', 'ligaments', 'The LCL runs down the outer side of the knee from the femur to the head of the fibula.'],
  mcl: ['Medial collateral ligament', 'ligaments', 'The MCL connects the femur to the tibia on the inner side of the knee.'],
  patellar: ['Patellar ligament', 'ligaments', 'This broad band connects the lower part of the kneecap to the front of the tibia.'],
  biceps: ['Biceps femoris tendon', 'tendons', 'Follow this hamstring tendon down the outer side of the knee towards the head of the fibula.'],
  popliteus: ['Popliteus tendon', 'tendons', 'This tendon passes beneath the lateral collateral ligament to reach the outer part of the femur.']
}

export const views = {
  Oblique: [-44, 9], Front: [0, 0], Lateral: [-90, 0], Back: [-180, 0],
  Medial: [90, 0], Top: [0, 89], Bottom: [0, -89]
}

export const tour = [
  {title:'Find the kneecap', part:'patella', view:'Front', layers:['bones'],
    text:'The patella sits in front of the femur. Rotate the model to see the space between them.'},
  {title:'Follow the cartilage', part:'femoral', view:'Oblique', layers:['bones','cartilage'], hide:['patella','kneecap'],
    text:'The smooth blue layer covers the rounded ends of the femur. Turn the joint to follow it around the back.'},
  {title:'Compare the menisci', part:'lateral', view:'Top', layers:['bones','menisci'], hide:['patella','femur'],
    text:'Look down onto the tibia. The lateral meniscus is on the fibula side. Compare its curved outline with the medial meniscus.'},
  {title:'Trace the crossing bands', part:'acl', view:'Front', layers:['bones','ligaments'], hide:['patella','femur','patellar'],
    text:'The ACL and PCL cross inside the knee. Rotate the model to see both. The longer collateral ligaments run along the sides.'}
]
