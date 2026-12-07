/**
 * Per-scene content for the ten biohazard sub-pages under /services/biohazard-cleaning.
 * Every statement comes from existing repo pages (the biohazard knowledge page and each
 * page's own FAQ) or from the primary sources linked in `sources`. Titles and descriptions
 * must be unique across scenes; scene-content.test.ts fails otherwise.
 */
export interface SceneSource {
  label: string;
  href: string;
}

export interface SceneContent {
  slug: string;
  serviceName: string;
  title: string;
  description: string;
  heroSubtitle: string;
  intro: string[];
  involvesHeading: string;
  involves: string[];
  responsibilityHeading: string;
  responsibility: string[];
  sources?: SceneSource[];
}

export const SCENE_CONTENT: SceneContent[] = [
  {
    slug: 'animal-waste',
    serviceName: 'Animal Waste Cleanup',
    title: 'Animal Waste Cleanup: Rodent, Bird and Bat Droppings',
    description:
      'Safe removal of rodent droppings, bird faeces, bat guano and pet waste, using HEPA vacuuming and protective equipment, and how insurers treat vermin damage.',
    heroSubtitle: 'Removing contaminated droppings and waste without sending dried particles into the air of the property.',
    intro: [
      'Animal waste in a building is more than an odour problem. Rodent droppings, bird faeces, bat guano and pet waste can carry bacteria, fungi, parasites and viruses, including Hantavirus, Salmonella, Cryptosporidium and Histoplasma capsulatum.',
      'When dried waste is disturbed, fine particles can become airborne and be breathed in. For that reason dry sweeping and ordinary vacuuming are not safe methods, and household cleaning products do not neutralise the pathogens involved.',
    ],
    involvesHeading: 'How animal waste is removed',
    involves: [
      'P2 or P3 respiratory protection and chemical-resistant protective equipment for everyone in the work area.',
      'HEPA-filtered vacuums for dried droppings, so Hantavirus particles are not aerosolised.',
      'Treatment of affected surfaces after the waste is removed, and checks before the space is occupied again.',
    ],
    responsibilityHeading: 'Insurance and vermin exclusions',
    responsibility: [
      'Cover depends on how the infestation occurred. A sudden event, such as wildlife entering after storm damage, is more likely to be covered than a gradual infestation. Check the vermin or pest damage exclusions in your Product Disclosure Statement.',
      'Where animal waste is one part of a larger accumulation of belongings, see hoarding cleanup.',
    ],
  },
  {
    slug: 'blood-cleanup',
    serviceName: 'Blood Cleanup',
    title: 'Blood Cleanup and Bloodborne Pathogen Decontamination',
    description:
      'How blood is decontaminated from hard and porous surfaces, why household products fall short against HIV and hepatitis, and what is documented for a claim.',
    heroSubtitle: 'Surface-by-surface decontamination after a blood spill, with the records an insurer asks for.',
    intro: [
      'Blood can carry bloodborne pathogens including HIV, hepatitis B, hepatitis C and MRSA. Hepatitis B can survive on surfaces for up to seven days, so a spill that looks cleaned can still be infectious.',
      'Household cleaning products cannot reach the 99.99 per cent kill rate required for these pathogens. Do not disturb the scene before a professional assessment.',
    ],
    involvesHeading: 'Which surfaces can be saved',
    involves: [
      'Hard, non-porous surfaces such as concrete, tiles, sealed timber and metal can typically be fully decontaminated.',
      'Porous materials such as carpet, mattresses, unsealed timber and particleboard often have to be removed and disposed of, because they cannot be adequately decontaminated.',
      'Each surface is assessed individually. Hospital-grade disinfectants, HEPA vacuums and extraction equipment are used with protective equipment, and waste goes out under clinical waste rules.',
      'Surface cleanliness is verified by ATP testing before the area is handed back.',
    ],
    responsibilityHeading: 'Documentation for an insurance claim',
    responsibility: [
      'Whether blood cleanup after a traumatic event is covered depends on your policy. Contact your insurer early. The records that support a claim are the incident description, the scope of works and the disposal manifests.',
    ],
  },
  {
    slug: 'bodily-fluids',
    serviceName: 'Bodily Fluid Cleanup',
    title: 'Bodily Fluid Cleanup: Vomit, Urine and Faeces',
    description:
      'Decontamination after vomit, urine, faeces and other secretions, including how carpet and upholstery are assessed and when it is safe to re-enter.',
    heroSubtitle: 'Hospital-grade disinfection and careful assessment of soft furnishings after bodily fluid contamination.',
    intro: [
      'Vomit, urine, faeces, blood and other secretions are classed as Category 2 to Category 3 biohazards, depending on whether bloodborne pathogens are present. They carry a risk of bacterial infection, including E. coli, Salmonella and Staphylococcus, and of viral transmission.',
      'Pathogens in bodily fluids can remain infectious for hours to days and degrade the surfaces they sit on, so delay increases both the spread and the damage.',
    ],
    involvesHeading: 'Carpet, upholstery and re-entry',
    involves: [
      'Carpet and soft furnishings are assessed for salvageability. Localised contamination on carpet may be treated with enzyme-based biological cleaners and hospital-grade disinfectant followed by extraction drying.',
      'Severe or widespread contamination usually means removal and disposal. Upholstered furniture is generally not restorable after significant exposure, because fluid penetrates deep into the foam.',
      'Occupants should stay out of the affected area until clearance testing confirms the pathogens have been eliminated.',
    ],
    responsibilityHeading: 'Waste and handling',
    responsibility: [
      'Cleanup needs hospital-grade disinfection, appropriate protective equipment and waste disposal under biological waste regulations.',
    ],
  },
  {
    slug: 'crime-scene-cleanup',
    serviceName: 'Crime Scene Cleanup',
    title: 'Crime Scene Cleanup After Police Release',
    description:
      'What happens once police release a scene: who arranges the cleaning, how Victim Assist Queensland lists crime scene cleaning expenses, and how discretion is kept.',
    heroSubtitle: 'Discreet decontamination once the scene has been released, and where financial help may be available in Queensland.',
    intro: [
      'Police are responsible for evidence collection and for releasing the scene. They do not clean it. Cleanup falls to the property owner, the next of kin or the estate, or to their insurer.',
      'Crime scene cleanup is the safe removal and disposal of blood, tissue and bodily fluids, decontamination of affected surfaces, and removal of materials that cannot be decontaminated.',
    ],
    involvesHeading: 'Discretion and access',
    involves: [
      'You do not need to be present. Access can be arranged through your insurer, the estate executor or the property manager, and many families choose not to return until the work is finished.',
      'Unmarked vehicles are available on request, and technicians work without attracting attention.',
      'A completion report with photographs records that the property has been decontaminated.',
    ],
    responsibilityHeading: 'Victim Assist Queensland',
    responsibility: [
      'Victim Assist Queensland lists "Damage to property (crime scene cleaning) expenses" among the other recovery expenses it can consider. Its page says you can only request them if you are the victim of an act of violence that happened in Queensland, a witness to one, a family member of a person killed by one, or have an injury from one, and the crime has been reported.',
      'The page also says you must demonstrate that the expenses are necessary due to the violence and will significantly help your recovery, and provide receipts or invoices. Confirm current conditions with Victim Assist Queensland before relying on it.',
    ],
    sources: [
      {
        label: 'Victim Assist Queensland: request other recovery expenses',
        href: 'https://www.qld.gov.au/justice/victims-of-crime/financial-assistance-for-victims/request-other-expenses',
      },
    ],
  },
  {
    slug: 'drug-lab-cleanup',
    serviceName: 'Drug Lab Decontamination',
    title: 'Drug Lab Decontamination and Clearance Testing',
    description:
      'Chemical decontamination of former drug laboratory properties, testing against clearance standards, and who carries the cost under a Queensland public health order.',
    heroSubtitle: 'Specialist chemical remediation of surfaces, ventilation and structure, tested before the property is occupied again.',
    intro: [
      'Illicit drug laboratories, particularly methamphetamine and fentanyl labs, leave volatile organic compounds, acids, solvents and heavy metals. Residues deposit on walls, ceilings, air handling systems and insulation, and exposure can cause respiratory damage, neurological effects and chemical burns.',
      'A suspected laboratory must be reported to police. Do not enter or touch anything. Police clearance does not certify that a property is chemically safe to occupy.',
    ],
    involvesHeading: 'Remediation and testing',
    involves: [
      'Removal of contaminated materials and specialist chemical decontamination of the structure.',
      'Replacement or cleaning of air handling systems, and surface and air testing against the state health authority clearance standard.',
      'Properties are tested before and after remediation. For methamphetamine, surface contamination has to be reduced below 0.5 micrograms per 100 square centimetres before a clearance certificate is issued.',
      'Where contamination reaches wall cavities or structural elements, more extensive deconstruction may be needed.',
    ],
    responsibilityHeading: 'Who pays in a Queensland rental',
    responsibility: [
      'The Residential Tenancies Authority states that a local government can issue a public health order to the owner of a rental property, that the owner may be required to take action to deal with any public health risk, and that the costs of complying are the owner\'s responsibility.',
      'It also states that the tenant is responsible for removing and disposing of contaminated furniture and personal possessions they own.',
    ],
    sources: [
      {
        label: 'Residential Tenancies Authority: drug contamination in a rental property',
        href: 'https://www.rta.qld.gov.au/during-a-tenancy/events-that-impact-the-agreement/drug-contamination-in-a-rental-property',
      },
    ],
  },
  {
    slug: 'hoarding-cleanup',
    serviceName: 'Hoarding Cleanup',
    title: 'Hoarding Cleanup: Sorting, Removal and Decontamination',
    description:
      'A staged approach to hoarding cleanups: sorting with the owner or guardian, the biohazard risks of rodents and mould, and what the scope depends on.',
    heroSubtitle: 'Respectful sorting and removal, with decontamination where droppings, mould or rotting material are present.',
    intro: [
      'Severely hoarded properties often contain rodent infestations with droppings and urine, mould from trapped moisture and decomposing organic matter, insects, rotting food, sharps and, at times, animal remains. These risks compound, so work needs full protective equipment, respirators and HEPA filtration.',
      'Structural damage from weight loads and from water getting into inaccessible areas is also common.',
    ],
    involvesHeading: 'How sorting is handled',
    involves: [
      'Work is planned with the property owner, family members or an appointed guardian, who help categorise items before anything is disposed of.',
      'Items are photographed and sorted into retain, donate and dispose. Nothing is discarded without consent except where an immediate biohazard risk requires it.',
      'The approach is trauma-informed: the person who lives there is treated with respect and dignity throughout.',
    ],
    responsibilityHeading: 'Scope and timeline',
    responsibility: [
      'The scope depends on the volume of material, the structural condition and the depth of contamination. A scoped timeline is given after the initial assessment, not before.',
    ],
  },
  {
    slug: 'infectious-disease',
    serviceName: 'Infectious Disease Decontamination',
    title: 'Infectious Disease Decontamination and Clearance Reporting',
    description:
      'Disinfection matched to the pathogen, ATP and swab verification, and clearance reports for insurers, health authorities and property managers.',
    heroSubtitle: 'Pathogen-specific disinfection of homes and commercial premises, with a written clearance record.',
    intro: [
      'Professional decontamination is needed after confirmed cases of highly infectious disease, such as tuberculosis, COVID-19 in high-transmission settings, norovirus outbreaks, meningococcal disease or any notifiable disease where surface contamination poses an ongoing risk.',
      'Healthcare facilities, aged care, schools and commercial properties are the most often affected. Notification to the state health authority may also be required.',
    ],
    involvesHeading: 'Methods and verification',
    involves: [
      'Hospital-grade liquid disinfectants, electrostatic spraying for even surface coverage, UV-C germicidal irradiation and HEPA air filtration, chosen for the pathogen. Norovirus needs different chemistry from coronavirus or mycobacterial contamination.',
      'Verification uses ATP bioluminescence testing for general surface cleanliness and targeted environmental swab testing where clinically indicated.',
      'Re-entry is only authorised once the clearance criteria are met.',
    ],
    responsibilityHeading: 'Clearance report',
    responsibility: [
      'Results are documented in a clearance report suitable for your insurer, the health authority or the property manager.',
    ],
  },
  {
    slug: 'sharps-disposal',
    serviceName: 'Needle and Sharps Cleanup',
    title: 'Needle and Sharps Cleanup for Properties',
    description:
      'Systematic search and collection of discarded needles and syringes, sealed in approved containers with a disposal manifest, and how insurers view the cause.',
    heroSubtitle: 'Finding and removing every sharp from a property, then disposing of them as regulated clinical waste.',
    intro: [
      'Discarded needles and syringes carry a needlestick risk, with potential transmission of hepatitis B, hepatitis C and HIV. In properties used for illicit drug use, sharps may carry bloodborne pathogens and drug residue.',
      'Each sharp has to be individually identified and collected with puncture-resistant equipment, then disposed of as regulated clinical waste under state health regulations. Standard cleaning staff are not trained or equipped for this.',
    ],
    involvesHeading: 'How a property is searched',
    involves: [
      'A systematic search of all accessible areas: inside and underneath furniture, wall cavities accessible at floor level and garden areas, using mirrors and torches.',
      'Sharps are collected one at a time with puncture-proof forceps into UN-approved sharps containers.',
      'Sealed containers go to a licensed clinical waste contractor, and a manifest confirms safe disposal.',
    ],
    responsibilityHeading: 'Insurance depends on the cause',
    responsibility: [
      'Sharps found after an illegal occupation or break-in may be treated under home insurance as malicious damage. Sharps from an occupant\'s own drug use may not be covered. The circumstances of discovery are documented in a professional report for your insurer.',
    ],
  },
  {
    slug: 'suicide-cleanup',
    serviceName: 'Suicide Scene Cleanup',
    title: 'Suicide Scene Cleanup: Compassionate Trauma Cleaning',
    description:
      'Guidance for families and property managers after a suicide: who to call first, when cleanup can begin, and what trauma-informed decontamination involves.',
    heroSubtitle: 'Quiet, careful decontamination for families and property managers, started only once the scene has been released.',
    intro: [
      'Contact emergency services on 000 first. Police and coronial authorities need to clear and release the scene before any cleanup begins. Do not try to clean it yourself.',
      'If you or someone you know needs support, Lifeline offers 24 hour crisis support and suicide prevention services on 13 11 14.',
    ],
    involvesHeading: 'Why specialist contractors are needed',
    involves: [
      'Blood, bodily fluids and decomposition material are Category 3 biohazards and can reach subfloors, wall cavities and structural elements that are not visible on the surface. Standard cleaning does not achieve biohazard clearance.',
      'Technicians use clinical-grade decontamination and are trained in trauma-informed practice, working with families and property managers with sensitivity and discretion.',
      'Family members and property owners should avoid being present during the work where possible, to protect their wellbeing.',
    ],
    responsibilityHeading: 'Insurance and timing',
    responsibility: [
      'Cover for biohazard cleanup after a traumatic event depends on your policy, so contact your insurer and the cleaning contractor at the same time. Delay allows decomposition to widen the scope of restoration. Documentation includes the scope of works, disposal manifests and clearance certificates.',
    ],
    sources: [{ label: 'Lifeline Australia', href: 'https://www.lifeline.org.au/' }],
  },
  {
    slug: 'unattended-death',
    serviceName: 'Unattended Death Cleanup',
    title: 'Unattended Death Cleanup and Odour Removal',
    description:
      'Remediation after an undiscovered death: who is responsible after police and coroner release, the health risks of decomposition, odour treatment and what can be restored.',
    heroSubtitle: 'Decontamination, material removal and odour treatment after a death that was not discovered for some time.',
    intro: [
      'Police, paramedics and coroners remove the deceased and carry out their investigation. Decontamination and cleanup of the property is the responsibility of the property owner, the next of kin or the estate, and emergency services do not cover it.',
      'Decomposition produces airborne pathogens, harmful gases and fluids that contaminate surfaces, flooring and subfloor materials, with a risk of bacterial infection. It should not be cleaned without biohazard training and equipment.',
    ],
    involvesHeading: 'What can be restored',
    involves: [
      'In most cases the property can be decontaminated and returned to a habitable condition.',
      'Porous materials that have absorbed biological matter, such as carpet, underlay and soft furnishings, must be disposed of. Hard surfaces, subfloor structures and walls can often be decontaminated and sealed.',
      'Residual odour is treated with ozone and thermal fogging, and the work is documented with before and after evidence.',
    ],
    responsibilityHeading: 'Insurance',
    responsibility: [
      'Some home insurance policies cover biohazard cleanup after an unattended or undiscovered death under property damage provisions, and cover varies by policy. Confirm with your insurer before engaging a contractor.',
    ],
  },
];

export function getSceneContent(slug: string): SceneContent {
  const scene = SCENE_CONTENT.find((s) => s.slug === slug);
  if (!scene) throw new Error(`No bio-forensic scene content for slug "${slug}"`);
  return scene;
}
