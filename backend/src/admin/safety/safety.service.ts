import { Injectable } from '@nestjs/common';

export interface SafetyGuide {
  id: string;
  title: string;
  summary: string;
  steps: string[];
}

@Injectable()
export class SafetyService {
  private readonly safetyGuides: SafetyGuide[] = [
    {
      id: 'cuts-scrapes',
      title: 'Cuts and Scrapes',
      summary: 'How to clean and bandage minor outdoor wounds.',
      steps: [
        '1-Wash your hands thoroughly with soap and clean water.',
        '2-Gently clean the wound to remove dirt or debris.',
        '3-Apply a thin layer of antiseptic ointment.',
        '4-Cover the area with a sterile bandage to prevent infection.'
      ],
    },
    {
      id: 'dehydration',
      title: 'Dehydration & Heat Exhaustion',
      summary: 'Recognizing and treating fluid loss during camping trips.',
      steps: [
        '1-Move the affected person to a shaded or cool area immediately.',
        '2-Loosen tight clothing and apply cool, wet cloths to the skin.',
        '3-Encourage small, frequent sips of water or an electrolyte drink.',
        '4-Seek emergency medical help if symptoms do not improve rapidly.'
      ],
    },
    {
      id: 'insect-bites',
      title: 'Insect Bites and Stings',
      summary: 'Managing pain, swelling, and preventing allergic complications.',
      steps: [
        '1-Remove any stinger carefully using a flat-edged object (like a card).',
        '2-Wash the site with soap and water.',
        '3-Apply a cold pack to reduce swelling and pain.',
        '4-Monitor for signs of severe allergic reactions (e.g., trouble breathing).'
      ],
    },
    {
      id: 'minor-burns',
      title: 'Minor Burns',
      summary: 'Cooling burns, protecting damaged skin, and reducing further injury.',
      steps: [
          '1-Move away from the heat source and remove nearby jewelry or clothing unless stuck to the skin.',
          '2-Cool the burn under cool running water for 20 minutes.',
          '3-Do not apply ice, butter, toothpaste, or creams to the burn.',
          '4-Cover the burn loosely with a sterile, non-fluffy dressing or clean cling film laid over it.',
          '5-Seek urgent medical attention for deep, large, chemical, electrical, or facial burns.',
      ],
    },
    {
      id: 'nosebleeds',
      title: 'Nosebleeds',
      summary: 'Stopping nasal bleeding safely and knowing when to seek help.',
      steps: [
          '1-Sit upright and lean forward slightly.',
          '2-Pinch the soft part of the nose just above the nostrils.',
          '3-Maintain continuous pressure for 10–15 minutes while breathing through the mouth.',
          '4-Avoid tilting the head backward or lying flat.',
          '5-Seek urgent medical help if bleeding is heavy, follows a serious injury, or persists after 20 minutes of firm pressure.',
      ],
    },
    {
      id: 'sprains',
      title: 'Sprains and Strains',
      summary: 'Reducing pain and swelling after an injury to a joint or muscle.',
      steps: [
          '1-Stop the activity and protect the injured area from further injury.',
          '2-Apply a cold pack wrapped in a towel for up to 20 minutes at a time.',
          '3-Use gentle compression if comfortable and not too tight.',
          '4-Elevate the injured limb when possible.',
          '5-Seek medical attention for severe pain, deformity, numbness, or inability to bear weight.',
      ],
    },
    {
      id: 'heat-exhaustion',
      title: 'Heat Exhaustion',
      summary: 'Recognizing overheating and cooling the body safely.',
      steps: [
          '1-Move the person to a cool, shaded, or air-conditioned place.',
          '2-Help them lie down and loosen unnecessary clothing.',
          '3-Cool the skin with cool water, wet cloths, and ventilation.',
          '4-If fully alert and able to swallow, offer cool water in small, frequent sips.',
          '5-Get medical help if symptoms worsen or do not improve within 30 minutes.',
          '6-If confusion, seizures, or loss of consciousness occur, suspect heatstroke and call emergency services immediately.',
      ],
    },
    {
      id: 'hypothermia',
      title: 'Hypothermia',
      summary: 'Responding to dangerous body cooling caused by cold exposure.',
      steps: [
          '1-Move the person to a sheltered, warm place.',
          '2-Remove wet clothing carefully and cover them with dry blankets.',
          '3-Warm the center of the body gradually, especially the chest, neck, and head.',
          '4-Give a warm, sweet, non-alcoholic drink only if the person is fully alert and can swallow safely.',
          '5-Do not rub the limbs or use direct intense heat.',
          '6-Call emergency services immediately if hypothermia is suspected, especially if the person is confused, drowsy, or unconscious.',
      ],
    },
    {
      id: 'choking',
      title: 'Choking',
      summary: 'Helping someone whose airway is blocked by food or another object.',
      steps: [
          '1-Ask whether the person can speak, cough, or breathe.',
          '2-If they can cough forcefully, encourage them to keep coughing.',
          '3-If an adult or child over one year has severe choking, give up to five back blows.',
          '4-If the blockage remains, give up to five abdominal thrusts, then alternate five back blows and five thrusts.',
          '5-For infants under one year, use five back blows followed by five chest thrusts; never use abdominal thrusts.',
          '6-Call emergency services if the blockage does not clear. If the person becomes unresponsive, begin CPR according to your training and follow the emergency dispatcher’s instructions.',
      ],
    },
    {
      id: 'fainting',
      title: 'Fainting',
      summary: 'Helping someone who briefly loses consciousness.',
      steps: [
          '1-Help the person lie flat on their back and protect them from injury.',
          '2-If there is no suspected injury, raise their legs slightly',
          '3-Loosen tight clothing and ensure fresh air is available.',
          '4-Check their breathing and responsiveness.',
          '5-If they do not wake promptly, call emergency services. If they are not breathing normally, begin CPR and use an AED if available.',
          '6-Do not give food or drink until the person is fully alert.',
      ],
    },
    {
      id: 'seizures',
      title: 'Seizures',
      summary: 'Protecting someone during a seizure and supporting recovery.',
      steps: [
          '1-Stay calm and move dangerous objects away from the person.',
          '2-Cushion their head with something soft and loosen tight clothing around the neck.',
          '3-Time the seizure and do not restrain their movements.',
          '4-Never put fingers, food, water, or objects into their mouth.',
          '5-When the seizure ends, check breathing and place them on their side if they are breathing normally.',
          '6-Call emergency services if the seizure lasts five minutes or longer, repeats without recovery, occurs in water, causes serious injury, or is the person’s first known seizure.',
      ],
    },
    {
      id: 'fractures',
      title: 'Suspected Fractures',
      summary: 'Protecting a potentially broken bone and preventing further injury.',
      steps: [
          '1-Keep the injured area still and support it in the position found.',
          '2-Do not try to straighten the bone or push a protruding bone back into place.',
          '3-Apply a cold pack wrapped in a cloth to reduce swelling.',
          '4-If there is an open wound, cover it with a sterile dressing without pressing directly on exposed bone.',
          '5-Check for changes in skin color, warmth, sensation, and movement beyond the injury.',
          '6-Seek urgent medical attention, especially for open fractures, severe deformity, or suspected injuries to the head, neck, back, or hip.',
      ],
    },
    {
      id: 'snake-bites',
      title: 'Snake Bites',
      summary: 'Reducing movement and obtaining emergency treatment after a possible snakebite.',
      steps: [
          '1-Move away from the snake without attempting to catch or kill it.',
          '2-Call emergency services or arrange immediate transport to a medical facility.',
          '3-Keep the person calm and as still as possible.',
          '4-Immobilize the bitten limb with a loose splint if possible and remove rings or tight items before swelling develops.',
          '5-Do not cut the wound, suck out venom, apply ice, or use a tourniquet.',
          '6-Do not delay medical care while trying traditional remedies or waiting for symptoms.',
      ],
    },
    {
      id: 'animal-bites',
      title: 'Animal Bites',
      summary: 'Cleaning bite wounds and reducing infection and rabies risks.',
      steps: [
          '1-Move to a safe location away from the animal.',
          '2-Wash and flush the wound thoroughly with soap and running water for about 15 minutes.',
          '3-Control bleeding with firm pressure using clean gauze, unless an object is embedded.',
          '4-Cover the wound with a clean dressing.',
          '5-Seek prompt medical assessment for rabies prevention and tetanus vaccination, particularly after bites from unknown or unvaccinated animals.',
          '6-Seek urgent care for deep wounds, severe bleeding, or bites to the face, hands, or joints.',
      ],
    },
    {
      id: 'eye-injury',
      title: 'Eye Injuries',
      summary: 'Protecting the eye from further damage and responding to foreign objects or chemicals.',
      steps: [
          '1-Do not rub or press on the injured eye.',
          '2-For loose dust or small particles, gently rinse with clean water if there is no penetrating injury.',
          '3-For chemical splashes, immediately rinse the eye continuously with plenty of clean, lukewarm running water for at least 20 minutes.',
          '4-If an object is embedded or the eye has been penetrated, do not remove the object or rinse the eye; protect it with a rigid shield without pressure.',
          '5-Seek urgent medical care for chemical exposure, severe pain, vision changes, or penetrating injuries.',
      ],
    },
    {
      id: 'dehydration',
      title: 'Dehydration',
      summary: 'Replacing lost fluids and recognizing signs of serious dehydration.',
      steps: [
          '1-Move the person to a cool place if heat exposure is involved.',
          '2-Offer frequent small sips of water if they are fully alert and able to swallow.',
          '3-Use an oral rehydration solution for fluid loss caused by diarrhea or vomiting, following the package instructions.',
          '4-Monitor for dizziness, dry mouth, reduced urination, or increasing weakness.',
          '5-Seek urgent medical attention for confusion, fainting, inability to drink, or very little or no urine.',
      ],
    },
    {
      id: 'electric-shock',
      title: 'Electric Shock',
      summary: 'Responding safely to electrical injuries and possible cardiac emergencies.',
      steps: [
          '1-Do not touch the person until the electrical source has been switched off and the scene is safe.',
          '2-Call emergency services for a significant electrical shock or suspected high-voltage exposure.',
          '3-Check responsiveness and normal breathing once it is safe to approach.',
          '4-If the person is unresponsive and not breathing normally, begin CPR and use an AED if available.',
          '5-Cover any burns with a sterile, non-fluffy dressing.',
          '6-Arrange urgent medical assessment after significant electrical exposure, even if external injuries appear minor.',
      ],
    },
    {
      id: 'poisoning',
      title: 'Poisoning',
      summary: 'Responding to suspected ingestion, inhalation, or exposure to toxic substances.',
      steps: [
          '1-Protect yourself from exposure and move away from contaminated air if it is safe to do so.',
          '2-Call emergency services or a poison information service immediately for advice.',
          '3-Do not induce vomiting or give food, drink, or home remedies unless instructed by a medical professional.',
          '4-If a chemical is on the skin, remove contaminated clothing and rinse the skin thoroughly with running water.',
          '5-If a substance enters the eyes, rinse immediately with clean running water.',
          '6-Keep the container or product label available for medical professionals, without delaying treatment.',
      ],
    },
    {
      id: 'cardiac-arrest',
      title: 'Cardiac Arrest',
      summary: 'Recognizing cardiac arrest and responding with CPR and an AED.',
      steps: [
          '1-Check whether the person responds and whether they are breathing normally.',
          '2-Call emergency services and ask someone to bring an automated external defibrillator (AED).',
          '3-If the person is unresponsive and not breathing normally, start chest compressions immediately.',
          '4-For an adult, push hard and fast in the center of the chest at 100–120 compressions per minute.',
          '5-If trained, give rescue breaths as part of CPR; otherwise, perform hands-only CPR while following dispatcher instructions.',
          '6-Turn on the AED and follow its spoken instructions as soon as it arrives.',
      ],
    },
  ];

  findAll(): SafetyGuide[] {
    return this.safetyGuides;
  }

  findById(id: string): SafetyGuide | undefined {
    return this.safetyGuides.find((guide) => guide.id === id);
  }
}