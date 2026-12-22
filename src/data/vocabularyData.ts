import type { VocabularyItem } from '../types/lingua';

export const INITIAL_VOCAB_CATEGORIES = [
  'Family',
  'Animals',
  'Clothing',
  'Food',
  'School',
  'Home',
  'Places',
  'Transportation',
  'Feelings',
  'Daily activities',
  'Nature',
  'Technology',
  'Work',
  'Travel',
  'Health',
  'Society',
] as const;

const seedDate = 1735689600000;

function makeWord(
  id: string,
  word: string,
  definition: string,
  example: string,
  topic: string,
  difficulty: VocabularyItem['difficulty']
): VocabularyItem {
  return {
    id,
    word,
    definition,
    example,
    topic,
    difficulty,
    dateAdded: seedDate,
  };
}

export const INITIAL_VOCABULARY: VocabularyItem[] = [
  // Family
  makeWord('fam-1', 'relative', 'A person connected to you by blood or marriage.', 'Every summer we visit a relative in the north.', 'Family', 'Beginner'),
  makeWord('fam-2', 'nephew', 'The son of your brother or sister.', 'My nephew started primary school this week.', 'Family', 'Elementary'),
  makeWord('fam-3', 'niece', 'The daughter of your brother or sister.', 'His niece plays the violin very well.', 'Family', 'Elementary'),
  makeWord('fam-4', 'generation', 'All the people born and living at about the same time.', 'Three generations gathered around the dinner table.', 'Family', 'Intermediate'),
  makeWord('fam-5', 'household', 'A house and all the people who live in it together.', 'Each household receives a weekly recycling guide.', 'Family', 'Intermediate'),
  makeWord('fam-6', 'ancestor', 'A member of your family who lived many years ago.', 'Her ancestors moved to this city in 1890.', 'Family', 'Advanced'),

  // Animals
  makeWord('ani-1', 'feather', 'One of the light soft parts covering a bird.', 'We found a blue feather near the garden bench.', 'Animals', 'Beginner'),
  makeWord('ani-2', 'shelter', 'A safe place where animals or people are protected.', 'The lost dog was taken to a local animal shelter.', 'Animals', 'Elementary'),
  makeWord('ani-3', 'mammal', 'A warm-blooded animal that feeds its young with milk.', 'A whale is a large mammal that lives in the ocean.', 'Animals', 'Intermediate'),
  makeWord('ani-4', 'habitat', 'The natural environment where an animal normally lives.', 'Forests provide an important habitat for deer.', 'Animals', 'Intermediate'),
  makeWord('ani-5', 'flock', 'A group of birds or sheep moving together.', 'A flock of birds flew quietly over the valley.', 'Animals', 'Elementary'),
  makeWord('ani-6', 'nocturnal', 'Active during the night and resting during the day.', 'Owls are nocturnal hunters with sharp eyesight.', 'Animals', 'Advanced'),

  // Clothing
  makeWord('clo-1', 'sleeve', 'The part of a shirt or jacket that covers your arm.', 'He rolled up his sleeves before washing the dishes.', 'Clothing', 'Beginner'),
  makeWord('clo-2', 'scarf', 'A long piece of cloth worn around the neck for warmth.', 'She wrapped a wool scarf around her neck.', 'Clothing', 'Beginner'),
  makeWord('clo-3', 'cotton', 'A soft white fiber used to make light clothing.', 'This summer shirt is made of pure cotton.', 'Clothing', 'Elementary'),
  makeWord('clo-4', 'pocket', 'A small bag sewn into clothing to hold items.', 'I keep my house key inside my front pocket.', 'Clothing', 'Beginner'),
  makeWord('clo-5', 'fabric', 'Cloth produced by weaving or knitting fibers.', 'The tailor selected a durable fabric for the coat.', 'Clothing', 'Intermediate'),
  makeWord('clo-6', 'formal', 'Suitable for official, serious, or important occasions.', 'Guests are expected to wear formal clothing.', 'Clothing', 'Intermediate'),

  // Food
  makeWord('foo-1', 'ingredient', 'One of the foods used to prepare a specific dish.', 'Fresh garlic is the key ingredient in this soup.', 'Food', 'Elementary'),
  makeWord('foo-2', 'beverage', 'Any type of drink except plain water.', 'Warm tea is my favorite evening beverage.', 'Food', 'Intermediate'),
  makeWord('foo-3', 'portion', 'An amount of food served to one person.', 'The restaurant serves generous portions of rice.', 'Food', 'Intermediate'),
  makeWord('foo-4', 'recipe', 'Written instructions for cooking a particular dish.', 'My grandmother wrote down her bread recipe.', 'Food', 'Beginner'),
  makeWord('foo-5', 'flavor', 'The distinctive taste of a food or drink.', 'Lemon adds a bright flavor to baked fish.', 'Food', 'Elementary'),
  makeWord('foo-6', 'nutritious', 'Containing substances that keep the body healthy.', 'Lentils and vegetables make a nutritious meal.', 'Food', 'Advanced'),

  // School
  makeWord('sch-1', 'assignment', 'A task or piece of work given to a student.', 'The history assignment is due next Tuesday.', 'School', 'Elementary'),
  makeWord('sch-2', 'notebook', 'A book with blank or lined pages for writing notes.', 'Please copy the new words into your notebook.', 'School', 'Beginner'),
  makeWord('sch-3', 'library', 'A room or building containing books to read or borrow.', 'The library stays quiet during exam week.', 'School', 'Beginner'),
  makeWord('sch-4', 'schedule', 'A plan showing the times of classes or activities.', 'Check your schedule before choosing a lab time.', 'School', 'Intermediate'),
  makeWord('sch-5', 'review', 'To study material again to remember it better.', 'I review my grammar notes every evening.', 'School', 'Elementary'),
  makeWord('sch-6', 'curriculum', 'All the subjects taught in a school or course.', 'The updated curriculum focuses on clear writing.', 'School', 'Advanced'),

  // Home
  makeWord('hom-1', 'kitchen', 'The room where food is prepared and cooked.', 'The smell of fresh coffee filled the kitchen.', 'Home', 'Beginner'),
  makeWord('hom-2', 'blanket', 'A warm cover placed on a bed for sleeping.', 'Add an extra blanket because the night is cold.', 'Home', 'Beginner'),
  makeWord('hom-3', 'hallway', 'A long passage connecting rooms inside a building.', 'Leave your wet umbrella in the hallway.', 'Home', 'Elementary'),
  makeWord('hom-4', 'furniture', 'Large movable objects such as chairs, tables, and beds.', 'They painted the room before buying new furniture.', 'Home', 'Elementary'),
  makeWord('hom-5', 'appliance', 'An electrical machine used for household work.', 'A refrigerator is an essential kitchen appliance.', 'Home', 'Intermediate'),
  makeWord('hom-6', 'renovate', 'To repair and improve an old building or room.', 'They plan to renovate the study room in autumn.', 'Home', 'Advanced'),

  // Places
  makeWord('pla-1', 'corner', 'The point where two streets or walls meet.', 'The bakery stands on the corner of Oak Street.', 'Places', 'Beginner'),
  makeWord('pla-2', 'neighborhood', 'A particular area of a town where people live.', 'Our neighborhood has two small parks.', 'Places', 'Elementary'),
  makeWord('pla-3', 'harbor', 'A sheltered area of water where boats stay safely.', 'Fishing boats returned to the harbor at sunset.', 'Places', 'Intermediate'),
  makeWord('pla-4', 'crossroads', 'A place where two or more roads meet and cross.', 'Turn left at the crossroads near the bridge.', 'Places', 'Intermediate'),
  makeWord('pla-5', 'district', 'An area of a city with a specific purpose or boundary.', 'The market district becomes lively on Fridays.', 'Places', 'Intermediate'),
  makeWord('pla-6', 'courtyard', 'An open space surrounded by walls or buildings.', 'Students read quietly under the trees in the courtyard.', 'Places', 'Advanced'),

  // Transportation
  makeWord('tra-1', 'passenger', 'A person traveling in a bus, train, car, or plane.', 'Each passenger may carry one small bag.', 'Transportation', 'Beginner'),
  makeWord('tra-2', 'platform', 'The raised area beside train tracks for passengers.', 'The next train departs from platform four.', 'Transportation', 'Elementary'),
  makeWord('tra-3', 'route', 'A way or course taken to travel between places.', 'We chose a shorter route to avoid traffic.', 'Transportation', 'Elementary'),
  makeWord('tra-4', 'transfer', 'To move from one bus, train, or vehicle to another.', 'Passengers must transfer at Central Station.', 'Transportation', 'Intermediate'),
  makeWord('tra-5', 'delay', 'A period of time when something happens later than planned.', 'Heavy rain caused a twenty-minute delay.', 'Transportation', 'Intermediate'),
  makeWord('tra-6', 'commute', 'To travel regularly between home and work or school.', 'Her morning commute takes forty minutes by train.', 'Transportation', 'Advanced'),

  // Feelings
  makeWord('fee-1', 'calm', 'Peaceful, quiet, and without worry or anger.', 'Take a deep breath and try to stay calm.', 'Feelings', 'Beginner'),
  makeWord('fee-2', 'proud', 'Pleased about something good you or someone did.', 'His parents felt proud of his steady progress.', 'Feelings', 'Elementary'),
  makeWord('fee-3', 'curious', 'Eager to learn or know more about something.', 'The curious student asked three thoughtful questions.', 'Feelings', 'Elementary'),
  makeWord('fee-4', 'anxious', 'Worried or nervous about what might happen.', 'She felt anxious before speaking in front of the class.', 'Feelings', 'Intermediate'),
  makeWord('fee-5', 'grateful', 'Feeling or showing thanks for something helpful.', 'I am grateful for your clear explanation.', 'Feelings', 'Intermediate'),
  makeWord('fee-6', 'determined', 'Firmly decided to succeed despite difficulty.', 'He remained determined to finish the book on time.', 'Feelings', 'Advanced'),

  // Daily activities
  makeWord('dai-1', 'arrange', 'To put things in a neat or useful order.', 'I arrange my desk every night before sleep.', 'Daily activities', 'Elementary'),
  makeWord('dai-2', 'prepare', 'To make something or yourself ready for use.', 'They prepare dinner together at six o clock.', 'Daily activities', 'Beginner'),
  makeWord('dai-3', 'tidy', 'Clean and organized with everything in its place.', 'Keeping a tidy room helps me focus better.', 'Daily activities', 'Elementary'),
  makeWord('dai-4', 'errand', 'A short trip made to complete a simple task.', 'I have one quick errand at the post office.', 'Daily activities', 'Intermediate'),
  makeWord('dai-5', 'routine', 'A regular sequence of actions followed every day.', 'A short morning routine builds steady discipline.', 'Daily activities', 'Intermediate'),
  makeWord('dai-6', 'prioritize', 'To decide which tasks are most important to do first.', 'Learn to prioritize difficult topics while fresh.', 'Daily activities', 'Advanced'),

  // Nature
  makeWord('nat-1', 'stream', 'A small, narrow river of flowing water.', 'Clear water flows through the mountain stream.', 'Nature', 'Beginner'),
  makeWord('nat-2', 'shadow', 'A dark shape formed when something blocks light.', 'The tall pine tree casts a long shadow.', 'Nature', 'Beginner'),
  makeWord('nat-3', 'meadow', 'A field covered mostly with grass and wild flowers.', 'Horses walked peacefully across the green meadow.', 'Nature', 'Intermediate'),
  makeWord('nat-4', 'breeze', 'A gentle, pleasant, light wind.', 'A cool evening breeze came from the sea.', 'Nature', 'Elementary'),
  makeWord('nat-5', 'soil', 'The top layer of earth in which plants grow.', 'Healthy soil holds moisture for young roots.', 'Nature', 'Elementary'),
  makeWord('nat-6', 'landscape', 'Everything visible in a wide area of countryside.', 'Snow completely changed the winter landscape.', 'Nature', 'Intermediate'),

  // Technology
  makeWord('tec-1', 'device', 'A piece of equipment made for a particular purpose.', 'This portable device stores all my audio lessons.', 'Technology', 'Beginner'),
  makeWord('tec-2', 'battery', 'A unit that stores electrical power for a device.', 'Charge the battery fully before a long trip.', 'Technology', 'Beginner'),
  makeWord('tec-3', 'storage', 'Space on a device used to save files and data.', 'Keep enough free storage for voice recordings.', 'Technology', 'Elementary'),
  makeWord('tec-4', 'backup', 'An extra copy of data saved in case of loss.', 'Export a local backup file once a week.', 'Technology', 'Intermediate'),
  makeWord('tec-5', 'offline', 'Working without any connection to the internet.', 'The dictionary works completely offline on this player.', 'Technology', 'Elementary'),
  makeWord('tec-6', 'interface', 'The screen controls that let a user operate a program.', 'A clean interface makes daily study faster.', 'Technology', 'Advanced'),

  // Work
  makeWord('wor-1', 'colleague', 'A person who works in the same office or team.', 'My colleague shared the notes from yesterday.', 'Work', 'Intermediate'),
  makeWord('wor-2', 'deadline', 'The latest time by which work must be completed.', 'We finished the report ahead of the deadline.', 'Work', 'Intermediate'),
  makeWord('wor-3', 'meeting', 'An occasion when people gather to discuss work.', 'The morning meeting starts promptly at nine.', 'Work', 'Beginner'),
  makeWord('wor-4', 'salary', 'The regular money paid to someone for doing a job.', 'The company pays a monthly salary on the first.', 'Work', 'Elementary'),
  makeWord('wor-5', 'skill', 'An ability to do something well through practice.', 'Clear writing is a valuable skill in every job.', 'Work', 'Beginner'),
  makeWord('wor-6', 'efficient', 'Working well without wasting time or effort.', 'A simple checklist creates an efficient workflow.', 'Work', 'Advanced'),

  // Travel
  makeWord('trv-1', 'luggage', 'Suitcases and bags used to carry clothes on a trip.', 'Keep your luggage locked while waiting inside.', 'Travel', 'Elementary'),
  makeWord('trv-2', 'arrival', 'The act of reaching the place you are traveling to.', 'Our arrival time is printed on the ticket.', 'Travel', 'Intermediate'),
  makeWord('trv-3', 'departure', 'The act of leaving a place to begin a journey.', 'Check the gate thirty minutes before departure.', 'Travel', 'Intermediate'),
  makeWord('trv-4', 'border', 'The dividing line between two countries or regions.', 'The train slowed down near the northern border.', 'Travel', 'Elementary'),
  makeWord('trv-5', 'compass', 'An instrument that shows north, south, east, and west.', 'Hikers carry a map and a reliable compass.', 'Travel', 'Elementary'),
  makeWord('trv-6', 'itinerary', 'A detailed plan of places and times for a journey.', 'Our itinerary includes two museums and a park.', 'Travel', 'Advanced'),

  // Health
  makeWord('hea-1', 'posture', 'The way you hold your body when sitting or standing.', 'Good posture reduces neck pain during reading.', 'Health', 'Intermediate'),
  makeWord('hea-2', 'habit', 'Something you do regularly, often without thinking.', 'Drinking enough water is a healthy daily habit.', 'Health', 'Beginner'),
  makeWord('hea-3', 'recovery', 'The process of becoming well again after illness.', 'Rest and sleep help speed up recovery.', 'Health', 'Intermediate'),
  makeWord('hea-4', 'symptom', 'A physical sign that someone may be unwell.', 'A sore throat is a common symptom of a cold.', 'Health', 'Intermediate'),
  makeWord('hea-5', 'exercise', 'Physical activity done to stay strong and healthy.', 'A brisk walk is gentle and effective exercise.', 'Health', 'Beginner'),
  makeWord('hea-6', 'balanced', 'Containing the right amounts of different things.', 'A balanced diet supports steady energy all day.', 'Health', 'Elementary'),

  // Society
  makeWord('soc-1', 'community', 'A group of people living in the same area or sharing interests.', 'Our community organized a book exchange event.', 'Society', 'Elementary'),
  makeWord('soc-2', 'respect', 'Polite behavior and care for other people and rules.', 'Speak with respect even when you disagree.', 'Society', 'Beginner'),
  makeWord('soc-3', 'volunteer', 'Someone who offers time and help without payment.', 'Every volunteer helped clean the public park.', 'Society', 'Intermediate'),
  makeWord('soc-4', 'tradition', 'A custom passed down from older to younger generations.', 'Reading stories together is a warm family tradition.', 'Society', 'Intermediate'),
  makeWord('soc-5', 'responsibility', 'A duty to take care of something or someone.', 'Honesty is a shared responsibility in daily life.', 'Society', 'Advanced'),
  makeWord('soc-6', 'citizen', 'A legal member of a country or town.', 'Every citizen benefits from safe, clean streets.', 'Society', 'Elementary'),
];
