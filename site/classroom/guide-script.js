// Source times refer to the original consultation. Cue lengths pace the teaching
// narration when a device has no speech voice or the learner chooses captions.
export const scenes = [
  {
    title: 'Find the kneecap',
    status: 'Anatomy',
    sourceTime: '0:00–0:09',
    clinical: 'The clinician opens the right-knee MRI in the axial plane and identifies the patella and femur. The teaching atlas shows a representative left knee.',
    terms: ['patella', 'femur', 'scanPlanes'],
    beats: [
      { target: 'patella', seconds: 10, text: 'Start at the front of the knee. The bone under the pointer is the patella, or kneecap. We’ll turn it to look behind it.' },
      { target: 'femur', seconds: 9, text: 'This larger bone is the femur, or thighbone. The back of the kneecap faces a groove in the lower end of this bone.' }
    ]
  },
  {
    title: 'Two findings behind the kneecap',
    status: 'Finding',
    sourceTime: '0:09–0:21',
    clinical: 'The clinician describes subchondral marrow oedema at the patellar articular apex and a small chondral fissure. He gives no depth or grade for the fissure.',
    terms: ['subchondral', 'oedema', 'apex', 'cartilage', 'fissure', 'pain'],
    beats: [
      { target: 'ridge', seconds: 13, text: 'Follow the pointer to the ridge on the back of the kneecap. Just beneath its smooth covering, the doctor saw a change inside the bone called marrow oedema.' },
      { target: 'patellarCartilage', seconds: 12, text: 'Now look at the covering itself. This is joint cartilage. The doctor also saw a small fissure here. Picture a narrow split in the covering, with the marrow change underneath.' }
    ]
  },
  {
    title: 'The groove facing the kneecap',
    status: 'Finding',
    sourceTime: '0:21–0:35 and 1:27–1:32',
    clinical: 'The clinician describes strain and later oedema on the medial side of the femoral trochlea, opposite the patella.',
    terms: ['trochlea', 'medial', 'oedema'],
    beats: [
      { target: 'femur', seconds: 8, text: 'Let’s move across the joint to the thighbone. Follow its front surface down to the groove where the kneecap glides.' },
      { target: 'trochlea', seconds: 12, text: 'This groove is the trochlea. The pointer is on its inner side, towards the other knee. The doctor saw changes here too and described this area as being under strain.' }
    ]
  },
  {
    title: 'The inner end of the thighbone',
    status: 'Finding',
    sourceTime: '0:35–0:45 and 1:22–1:27',
    clinical: 'The clinician identifies an additional area of marrow oedema in the medial femoral condyle. He shows it again in the sagittal and coronal views.',
    terms: ['condyle', 'medial', 'oedema', 'pain', 'scanPlanes'],
    beats: [
      { target: 'condyle', seconds: 11, text: 'Move away from the groove to this rounded inner end of the thighbone. It sits just above the joint line. This is the medial femoral condyle.' },
      { target: 'condyle', seconds: 12, text: 'The doctor saw another area of marrow oedema inside this part of the bone. A bone bruise can give a similar MRI appearance. Here, he interpreted the pattern as stress from loading.' }
    ]
  },
  {
    title: 'What “kissing lesions” means',
    status: 'Doctor’s interpretation',
    sourceTime: '0:26–0:35, 0:52–1:03 and 1:37–1:44',
    clinical: 'The clinician proposes contact between the patellar and trochlear surfaces during loaded flexion as a contributor to the stress pattern. The animation illustrates movement only.',
    terms: ['kissing', 'flexion', 'trochlea', 'cartilage'],
    beats: [
      { target: 'ridge', seconds: 8, text: 'Let’s return to the back of the kneecap. Remember the change under its covering? Watch where this surface goes as the knee bends.' },
      { target: 'contact', seconds: 13, text: 'The kneecap engages the groove. The doctor called the changes on the two facing surfaces “kissing lesions”. He thought loading the knee while bent might be stressing both areas.' },
      { target: 'contact', seconds: 14, text: 'He gave squats, lunges and some Pilates movements as examples of loaded bending. That was his explanation for the pattern seen on the scan. This explains one person’s scan; it is not advice about exercise.' }
    ]
  },
  {
    title: 'Both menisci looked fine',
    status: 'Described as fine',
    sourceTime: '0:45–0:49 and 1:06–1:11',
    clinical: 'The clinician describes the medial and lateral menisci as fine and specifically identifies the posterior horn of the medial meniscus.',
    terms: ['tibia', 'meniscus', 'medial', 'lateral', 'posteriorHorn'],
    beats: [
      { target: 'tibia', seconds: 9, text: 'Look at the broad top of the shinbone. Two curved pads sit here between the shinbone and thighbone. They help spread weight across the knee.' },
      { target: 'medialMeniscus', seconds: 11, text: 'This is the inner pad, the medial meniscus. The pointer is on its back portion, called the posterior horn. The doctor said the medial meniscus looked fine.' },
      { target: 'lateralMeniscus', seconds: 8, text: 'Across the joint is the outer pad, the lateral meniscus. The doctor said this one looked fine too.' }
    ]
  },
  {
    title: 'The two crossing ligaments',
    status: 'Described as fine',
    sourceTime: '0:49–0:52 and 1:12–1:21',
    clinical: 'The clinician describes both the anterior cruciate ligament and the posterior cruciate ligament as fine.',
    terms: ['ligament', 'acl', 'pcl'],
    beats: [
      { target: 'acl', seconds: 11, text: 'Look between the bones. This band is the anterior cruciate ligament, or ACL. It helps stop the shinbone sliding too far forward. The doctor said it looked fine.' },
      { target: 'pcl', seconds: 10, text: 'Follow the band crossing behind it. This is the posterior cruciate ligament, or PCL. It checks backward sliding of the shinbone. The doctor said this ligament looked fine as well.' }
    ]
  },
  {
    title: 'Put the three areas together',
    status: 'Recap',
    sourceTime: '1:22–1:44',
    clinical: 'In the coronal series the clinician revisits medial femoral condyle, trochlear and patellar oedema and again suggests excessive loaded flexion. These are his interpretations of the recorded MRI.',
    terms: ['condyle', 'trochlea', 'fissure', 'flexion'],
    beats: [
      { target: 'condyle', seconds: 7, text: 'In his final view from the front, the doctor returned to three places. First, the marrow change in the rounded inner end of the thighbone.' },
      { target: 'trochlea', seconds: 6, text: 'Second, the inner side of the groove at the front of the thighbone, where he also saw signs of stress.' },
      { target: 'ridge', seconds: 11, text: 'Third, the back of the kneecap, with marrow change and a small cartilage split. Those were his areas of concern. He described both cushioning pads and both crossing ligaments as fine.' }
    ]
  }
]

export const glossary = {
  patella: { term: 'Patella', meaning: 'Your kneecap. You can feel this small bone at the front of your knee.' },
  femur: { term: 'Femur', meaning: 'The thighbone. Its lower end meets the kneecap and the shinbone.' },
  tibia: { term: 'Tibia', meaning: 'The shinbone. Its wide upper end forms the lower half of the knee joint.' },
  apex: { term: 'Patellar articular apex', meaning: 'Here the doctor is pointing to the ridge on the joint-facing surface of the kneecap. You can see it in the cross-section looking up from the foot. In anatomy books, the apex of the patella usually means its lower tip; here it means the ridge.' },
  cartilage: { term: 'Articular cartilage', meaning: 'The smooth covering on the ends of bones where they meet in a joint. It helps the surfaces glide over each other.' },
  subchondral: { term: 'Subchondral', meaning: 'In the bone just beneath the joint cartilage. This word tells you where a finding is.' },
  oedema: { term: 'Bone marrow oedema', meaning: 'An area inside bone with a fluid-like appearance on MRI. A bruise can cause this appearance, and so can other processes. The doctor interpreted this pattern as a response to load.' },
  pain: { term: 'Oedema and pain', meaning: 'Oedema describes an MRI finding. It can accompany pain, and some people have it without symptoms. How much a knee hurts is something the person reports; it cannot be read from the scan.' },
  fissure: { term: 'Chondral fissure', meaning: 'A narrow split in the smooth cartilage covering a bone. Here the doctor called it small.' },
  trochlea: { term: 'Femoral trochlea', meaning: 'The groove on the front of the lower thighbone. The kneecap moves along it as the knee bends and straightens.' },
  medial: { term: 'Medial', meaning: 'On the inner side of this knee, towards the other knee.' },
  lateral: { term: 'Lateral', meaning: 'On the outer side of this knee, away from the other knee.' },
  condyle: { term: 'Medial femoral condyle', meaning: 'The rounded inner end of the thighbone, just above the shinbone.' },
  kissing: { term: 'Kissing lesions', meaning: 'In this explanation, changes in two joint surfaces that face one another. The doctor was referring to the kneecap and the groove opposite it.' },
  flexion: { term: 'Loaded flexion', meaning: 'Bending the knee while it bears force. Lowering into a squat is one example the doctor gave.' },
  meniscus: { term: 'Meniscus', meaning: 'One of the two crescent-shaped pads between the thighbone and shinbone. Together they are the menisci. They cushion the joint and spread the load.' },
  posteriorHorn: { term: 'Posterior horn', meaning: 'The back portion of a meniscus. Here the doctor pointed to the back of the inner pad.' },
  ligament: { term: 'Ligament', meaning: 'A strong band connecting one bone to another. Ligaments help guide and steady a joint.' },
  acl: { term: 'Anterior cruciate ligament (ACL)', meaning: 'One of the two crossing bands in the centre of the knee. It limits forward sliding of the shinbone relative to the thighbone.' },
  pcl: { term: 'Posterior cruciate ligament (PCL)', meaning: 'The crossing band behind the ACL. It limits backward sliding of the shinbone relative to the thighbone.' },
  scanPlanes: { term: 'Axial, sagittal and coronal', meaning: 'Three ways of slicing through a knee virtually. In the recording you see a cross-section looking up from the foot, then slices from the side, then from the front.' }
}

export const sources = [
  { title: 'OpenStax · Knee joint anatomy', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/9-6-anatomy-of-selected-synovial-joints' },
  { title: 'Cleveland Clinic · Bone marrow oedema', url: 'https://my.clevelandclinic.org/health/diseases/24622-bone-marrow-edema' },
  { title: 'Wikipedia (CC BY-SA 4.0) · Patella', url: 'https://en.wikipedia.org/wiki/Patella' },
  { title: 'Wikipedia (CC BY-SA 4.0) · Anterior cruciate ligament', url: 'https://en.wikipedia.org/wiki/Anterior_cruciate_ligament' },
  { title: 'Wikipedia (CC BY-SA 4.0) · Trabecular (bone marrow) oedema', url: 'https://en.wikipedia.org/wiki/Bone_marrow_edema' },
  { title: 'Fritz, Chaudhari and Boutin (2020) · Preoperative MRI of Articular Cartilage in the Knee', url: 'https://pubmed.ncbi.nlm.nih.gov/33124010/' }
]
