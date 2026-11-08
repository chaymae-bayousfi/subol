
import { CheckGuide } from './checklist.types';

export const CHECKLIST: CheckGuide = {
    warning:
        'Outdoor safety reminder: Do not rely on this checklist alone. ' +
        'Adapt it to local conditions and official advice. Use stoves and ' +
        'flames only where permitted, never inside an enclosed tent, and ' +
        'follow local rules for drinking water, wildlife, and waste.',

    lineChecker: [
        {
            id: 1,
            category: 'Essentials & Documents',
            addedChecks: [
                {
                    id: 'id-card',
                    label: 'ID card and required permits or reservations',
                },
                {
                    id: 'phone',
                    label: 'Phone',
                },
                {
                    id: 'emergency-contacts',
                    label: 'Emergency contacts written down',
                },
                {
                    id: 'cash-bank-card',
                    label: 'Cash and bank card',
                },
                {
                    id: 'transport-details',
                    label: 'Transport details / meeting point information',
                },
                {
                    id: 'offline-route-map',
                    label: 'Route map downloaded for offline use',
                },
                {
                    id: 'power-bank',
                    label: 'Power bank and charging cable',
                },
                {
                    id: 'whistle',
                    label: 'Whistle',
                },
            ],
        },

        {
            id: 2,
            category: 'Shelter & Sleeping',
            addedChecks: [
                {
                    id: 'tent',
                    label: 'Tent or bivouac shelter, poles and pegs',
                },
                {
                    id: 'groundsheet',
                    label: 'Groundsheet or footprint',
                },
                {
                    id: 'sleeping-bag',
                    label: 'Sleeping bag suitable for expected temperatures',
                },
                {
                    id: 'sleeping-mat',
                    label: 'Sleeping mat or insulated pad',
                },
                {
                    id: 'pillow',
                    label: 'Pillow or compact inflatable pillow (optional)',
                },
                {
                    id: 'tarp',
                    label: 'Tarp or extra rain cover',
                },
                {
                    id: 'tent-repair-kit',
                    label: 'Repair tape and tent-repair kit',
                },
                {
                    id: 'sleeping-comfort',
                    label: 'Eye mask and earplugs (optional)',
                },
            ],
        },

        {
            id: 3,
            category: 'Clothing & Footwear',
            addedChecks: [
                {
                    id: 'hiking-boots',
                    label: 'Hiking boots or sturdy trail shoes',
                },
                {
                    id: 'walking-socks',
                    label: 'Comfortable walking socks and spare pairs',
                },
                {
                    id: 'base-layers',
                    label: 'Base layers appropriate for the weather',
                },
                {
                    id: 'fleece',
                    label: 'Warm fleece or insulating layer',
                },
                {
                    id: 'waterproof-jacket',
                    label: 'Waterproof and windproof jacket',
                },
                {
                    id: 'hiking-pants',
                    label: 'Comfortable trousers / hiking pants',
                },
                {
                    id: 'spare-clothes',
                    label: 'Spare shirt and underwear',
                },
                {
                    id: 'warm-hat',
                    label: 'Warm hat or beanie',
                },
                {
                    id: 'sun-hat',
                    label: 'Sun hat or cap',
                },
                {
                    id: 'gloves',
                    label: 'Gloves if cold weather is possible',
                },
                {
                    id: 'sleepwear',
                    label: 'Lightweight sleepwear',
                },
                {
                    id: 'camp-shoes',
                    label: 'Sandals or camp shoes (optional)',
                },
                {
                    id: 'extra-layers',
                    label: 'Extra layers in a waterproof bag',
                },
            ],
        },

        {
            id: 4,
            category: 'Food & Cooking',
            addedChecks: [
                {
                    id: 'food',
                    label: 'Enough food plus a small emergency reserve',
                },
                {
                    id: 'snacks',
                    label: 'High-energy snacks',
                },
                {
                    id: 'drinking-water',
                    label: 'Drinking water for route and camp',
                },
                {
                    id: 'water-treatment',
                    label: 'Water filter, purifier, or treatment tablets',
                },
                {
                    id: 'stove',
                    label: 'Stove and compatible fuel, if permitted',
                },
                {
                    id: 'lighter-matches',
                    label: 'Lighter or waterproof matches',
                },
                {
                    id: 'pot-pan',
                    label: 'Pot or pan and lid',
                },
                {
                    id: 'eating-utensils',
                    label: 'Mug, bowl, plate, and cutlery',
                },
                {
                    id: 'food-storage',
                    label: 'Food-storage bags or reusable containers',
                },
                {
                    id: 'washing-supplies',
                    label: 'Sponge, cloth, and biodegradable washing liquid',
                },
                {
                    id: 'trash-bags',
                    label: 'Trash bags to carry out all rubbish',
                },
                {
                    id: 'cooler',
                    label: 'Small cooler if suitable for the trip',
                },
            ],
        },

        {
            id: 5,
            category: 'Hygiene & Personal Care',
            addedChecks: [
                {
                    id: 'toothbrush',
                    label: 'Toothbrush and toothpaste',
                },
                {
                    id: 'toilet-paper',
                    label: 'Toilet paper or tissues',
                },
                {
                    id: 'hand-sanitizer',
                    label: 'Hand sanitizer',
                },
                {
                    id: 'soap',
                    label: 'Biodegradable soap, away from natural water sources',
                },
                {
                    id: 'towel',
                    label: 'Small quick-dry towel',
                },
                {
                    id: 'sunscreen',
                    label: 'Sunscreen',
                },
                {
                    id: 'insect-repellent',
                    label: 'Insect repellent',
                },
                {
                    id: 'medications',
                    label: 'Personal medications',
                },
                {
                    id: 'menstrual-products',
                    label: 'Menstrual products if needed',
                },
                {
                    id: 'wet-wipes',
                    label: 'Wet wipes (pack used wipes out)',
                },
                {
                    id: 'toiletry-bag',
                    label: 'Small toiletry bag',
                },
            ],
        },

        {
            id: 6,
            category: 'First Aid & Safety',
            addedChecks: [
                {
                    id: 'first-aid-kit',
                    label: 'First-aid kit',
                },
                {
                    id: 'blister-plasters',
                    label: 'Blister plasters / moleskin',
                },
                {
                    id: 'personal-medication',
                    label: 'Personal medication and instructions',
                },
                {
                    id: 'wound-cleaning',
                    label: 'Antiseptic wipes or wound-cleaning supplies',
                },
                {
                    id: 'sterile-gauze',
                    label: 'Sterile gauze and adhesive dressings',
                },
                {
                    id: 'tweezers-scissors',
                    label: 'Tweezers and small scissors',
                },
                {
                    id: 'elastic-bandage',
                    label: 'Elastic bandage',
                },
                {
                    id: 'emergency-blanket',
                    label: 'Emergency blanket',
                },
                {
                    id: 'headlamp',
                    label: 'Headlamp or flashlight',
                },
                {
                    id: 'spare-light-batteries',
                    label: 'Spare batteries or backup light',
                },
                {
                    id: 'emergency-signaling',
                    label: 'Whistle and emergency signaling plan',
                },
                {
                    id: 'check-weather',
                    label: 'Check weather and local hazards',
                },
                {
                    id: 'share-route',
                    label: 'Tell someone your route and return time',
                },
            ],
        },

        {
            id: 7,
            category: 'Navigation & Tools',
            addedChecks: [
                {
                    id: 'maps',
                    label: 'Offline map and/or paper map',
                },
                {
                    id: 'compass',
                    label: 'Compass and knowledge of how to use it',
                },
                {
                    id: 'gps',
                    label: 'GPS device if needed',
                },
                {
                    id: 'multi-tool',
                    label: 'Multi-tool or repair tool where appropriate',
                },
                {
                    id: 'duct-tape',
                    label: 'Duct tape / repair tape',
                },
                {
                    id: 'paracord',
                    label: 'Paracord or spare cord',
                },
                {
                    id: 'notebook',
                    label: 'Small notebook and pencil',
                },
            ],
        },

        {
            id: 8,
            category: 'Lighting & Electronics',
            addedChecks: [
                {
                    id: 'headlamp-lighting',
                    label: 'Headlamp',
                },
                {
                    id: 'spare-batteries',
                    label: 'Spare batteries',
                },
                {
                    id: 'charged-power-bank',
                    label: 'Power bank fully charged',
                },
                {
                    id: 'charging-cables',
                    label: 'Charging cables',
                },
                {
                    id: 'waterproof-phone',
                    label: 'Phone in a waterproof pouch',
                },
                {
                    id: 'camera-binoculars',
                    label: 'Camera or binoculars (optional)',
                },
            ],
        },

        {
            id: 9,
            category: 'Comfort & Useful Extras',
            addedChecks: [
                {
                    id: 'trekking-poles',
                    label: 'Trekking poles if useful for terrain',
                },
                {
                    id: 'sunglasses',
                    label: 'Sunglasses',
                },
                {
                    id: 'lip-balm',
                    label: 'Lip balm with SPF',
                },
                {
                    id: 'sit-pad',
                    label: 'Lightweight sit pad',
                },
                {
                    id: 'activity',
                    label: 'Book, cards, or a small activity',
                },
                {
                    id: 'earplugs',
                    label: 'Earplugs',
                },
                {
                    id: 'clothing-bags',
                    label: 'Reusable bags for clean and dirty clothes',
                },
            ],
        },

        {
            id: 10,
            category: 'Before You Leave',
            addedChecks: [
                {
                    id: 'forecast',
                    label: 'Check forecast including nighttime temperatures',
                },
                {
                    id: 'camping-rules',
                    label: 'Confirm access, fire restrictions, and camping rules',
                },
                {
                    id: 'trip-plan',
                    label: 'Share route, group details, and return time',
                },
                {
                    id: 'charge-devices',
                    label: 'Charge phones, power banks, and lights',
                },
                {
                    id: 'test-equipment',
                    label: 'Test tent, stove, and water-treatment equipment',
                },
                {
                    id: 'pack-weight',
                    label: 'Pack heavier items close to your back',
                },
                {
                    id: 'emergency-number',
                    label: 'Leave trip plan and know local emergency number',
                },
                {
                    id: 'group-equipment',
                    label: 'Check water, warm layers, and footwear for everyone',
                },
                {
                    id: 'leave-no-trace',
                    label: 'Pack out rubbish and leave campsite as found',
                },
            ],
        },
    ],
};
