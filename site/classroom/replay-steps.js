// Approximate landmarks on the atlas in millimetres, x lateral, y superior, z anterior.
// These locate teaching regions. They are independent of the dimensions of the MRI.
const apex = { part: 'patella', at: [-2, 22, 29], label: 'Patellar ridge' }
const trochlea = { part: 'femoral', at: [-11, 10, 30], label: 'Medial trochlea' }
const condyle = { part: 'femur', at: [-26, -9, 5], label: 'Medial condyle' }
const posteriorHorn = { part: 'medial', at: [-20, -15, -22], label: 'Posterior horn' }

export const duration = 106
export const steps = [
  {
    start: 0, title: 'Find the kneecap', plane: 'Axial', cut: 22, view: 'room',
    parts: ['patella', 'femur'], markers: [apex],
    explanation: 'The doctor starts with an axial slice, looking up from the foot. The patella is at the front. Its back surface faces the groove in the lower femur.',
    look: 'Switch to Model section to see both bones in a single cross-section.'
  },
  {
    start: 9, title: 'Patellar oedema and cartilage fissure', plane: 'Axial', cut: 20, view: 'medial',
    parts: ['patella', 'kneecap'], markers: [apex],
    explanation: 'The doctor describes marrow oedema just beneath the cartilage at the patellar apex, the ridge on the back of the kneecap. He also points out a small chondral fissure, a split in the cartilage surface.',
    look: 'The cream bone and teal cartilage are separate surfaces. The marker identifies the region he discussed.'
  },
  {
    start: 21, title: 'The groove on the femur', plane: 'Axial', cut: 12, view: 'front',
    parts: ['femoral', 'kneecap', 'patella'], hide: ['patellar'], markers: [trochlea],
    explanation: 'He points to the inner side of the femoral trochlea, the groove that receives the kneecap, and describes strain there. He suspects loading the knee while bent, giving squats, lunges and some Pilates movements as examples.',
    look: 'Use Model section to see the relationship between the back of the patella and the front of the femur.'
  },
  {
    start: 36, title: 'Medial femoral condyle', plane: 'Sagittal', cut: -25, view: 'medial',
    parts: ['femur'], hide: ['mcl'], markers: [condyle],
    explanation: 'The doctor identifies another area of marrow oedema in the medial femoral condyle, the rounded inner end of the thighbone. He points it out again when he switches to a side view.',
    look: 'Follow the marker to the rounded end of the femur, just above the inner joint line.'
  },
  {
    start: 45, title: 'Medial meniscus and ACL', plane: 'Sagittal', cut: -21, view: 'medial',
    parts: ['medial', 'acl'], hide: ['mcl', 'patellar'], markers: [posteriorHorn],
    explanation: 'He says the medial meniscus looks fine and points to its posterior horn, the back portion. He then identifies the anterior cruciate ligament (ACL) and says it looks fine too.',
    look: 'The side section crosses the medial meniscus. Rotate the 3D knee to find the ACL nearer the centre.'
  },
  {
    start: 52, title: 'Why he called them kissing lesions', plane: 'Sagittal', cut: -5, view: 'medial',
    parts: ['patella', 'kneecap', 'femoral'], hide: ['mcl'], markers: [apex, trochlea], bend: true,
    explanation: 'Back at the kneecap, he proposes that the patellar and trochlear surfaces engage as the knee bends and may be stressing each other. He calls these opposing areas “kissing lesions”.',
    look: 'Move the flexion slider to follow the two surfaces. The hinge illustrates bending without modelling contact or load.'
  },
  {
    start: 66, title: 'Lateral meniscus and cruciate ligaments', plane: 'Sagittal', cut: 19, view: 'posterior',
    parts: ['lateral', 'acl', 'pcl'], hide: ['femur', 'patella', 'kneecap', 'mcl', 'lcl', 'patellar'], markers: [],
    explanation: 'The doctor describes the lateral meniscus and posterior cruciate ligament (PCL) as fine and points out the ACL again. He characterises what he has shown as a strain pattern.',
    look: 'The thighbone is hidden in 3D to expose the crossing ligaments. The side section here is through the lateral meniscus.'
  },
  {
    start: 82, title: 'Review from the front', plane: 'Coronal', cut: 8, view: 'front',
    parts: ['patella', 'kneecap', 'femur', 'femoral'], markers: [apex, trochlea, condyle],
    explanation: 'In the coronal series, he revisits the medial femoral condyle and trochlear oedema, then points out the bright area in the kneecap. He again links the overall pattern to loaded flexion.',
    look: 'The front-facing series passes through different depths. Move Section depth to sweep forward towards the kneecap.'
  }
]
