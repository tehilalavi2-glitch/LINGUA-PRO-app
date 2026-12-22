package com.linguapro.offline.data

object SeedContent {
    data class GrammarRule(
        val id: String,
        val number: Int,
        val title: String,
        val summary: String,
        val examplePos: String,
        val exampleNeg: String,
        val exampleQ: String,
        val question: String,
        val options: List<String>,
        val correctIndex: Int,
        val explanation: String
    )

    val initialVocabulary: List<VocabularyEntity> = listOf(
        VocabularyEntity("fam-1", "relative", "A person connected to you by blood or marriage.", "Every summer we visit a relative.", "Family", "Beginner"),
        VocabularyEntity("fam-2", "household", "A house and all the people who live together.", "Each household keeps a tidy kitchen.", "Family", "Intermediate"),
        VocabularyEntity("ani-1", "habitat", "The natural place where an animal lives.", "Forests are a safe habitat for deer.", "Animals", "Intermediate"),
        VocabularyEntity("clo-1", "scarf", "A warm cloth worn around the neck.", "She wears a wool scarf in winter.", "Clothing", "Beginner"),
        VocabularyEntity("foo-1", "ingredient", "One of the foods used to cook a dish.", "Garlic is a key ingredient in this soup.", "Food", "Elementary"),
        VocabularyEntity("sch-1", "schedule", "A plan showing times of classes or tasks.", "Check your schedule before leaving.", "School", "Intermediate"),
        VocabularyEntity("hom-1", "blanket", "A warm cover used on a bed.", "Add a blanket on cold nights.", "Home", "Beginner"),
        VocabularyEntity("pla-1", "crossroads", "A place where two roads meet.", "Turn left at the crossroads.", "Places", "Intermediate"),
        VocabularyEntity("tra-1", "platform", "Raised area beside train tracks.", "The train leaves from platform four.", "Transportation", "Elementary"),
        VocabularyEntity("fee-1", "calm", "Peaceful and without worry.", "Take a deep breath and stay calm.", "Feelings", "Beginner"),
        VocabularyEntity("dai-1", "routine", "Regular actions done every day.", "A morning routine builds discipline.", "Daily activities", "Intermediate"),
        VocabularyEntity("nat-1", "breeze", "A gentle, light wind.", "A cool breeze came from the sea.", "Nature", "Elementary"),
        VocabularyEntity("tec-1", "offline", "Working without internet connection.", "This player runs completely offline.", "Technology", "Elementary"),
        VocabularyEntity("wor-1", "deadline", "Latest time to finish a task.", "We finished before the deadline.", "Work", "Intermediate"),
        VocabularyEntity("trv-1", "luggage", "Bags carried during a trip.", "Keep your luggage close.", "Travel", "Elementary"),
        VocabularyEntity("hea-1", "habit", "Something done regularly.", "Reading daily is a good habit.", "Health", "Beginner"),
        VocabularyEntity("soc-1", "community", "People sharing an area or interest.", "Our community opened a library.", "Society", "Elementary")
    )

    val grammarRules: List<GrammarRule> = listOf(
        GrammarRule("do-does", 1, "Do and does", "Use DO with I/you/we/they and DOES with he/she/it.", "Yes, she does.", "He does not need Wi-Fi.", "Does your brother study here?", "___ your sister live nearby?", listOf("Do", "Does", "Is", "Are"), 1, "Singular third-person subject 'your sister' takes 'Does'."),
        GrammarRule("to-be", 2, "To be", "Use am (I), is (he/she/it), are (you/we/they).", "I am ready.", "It is not late.", "Are you comfortable?", "The rooms ___ quiet.", listOf("am", "is", "are", "be"), 2, "Plural noun 'rooms' takes 'are'."),
        GrammarRule("have-has", 3, "Have and has", "Use have with I/you/we/they; has with he/she/it.", "She has a book.", "He does not have a car.", "Does he have time?", "My teacher ___ three notebooks.", listOf("have", "has", "having", "is have"), 1, "Singular subject takes 'has'."),
        GrammarRule("present-simple-neg", 4, "Present Simple negative", "Use don't / doesn't + base verb (no -s).", "He likes tea.", "She does not like coffee.", "Does he like tea?", "Tom ___ drive to the city.", listOf("don't", "doesn't", "isn't", "not"), 1, "Use 'doesn't' with singular Tom."),
        GrammarRule("wh-questions", 5, "WH questions", "Pattern: WH + do/does + subject + base verb?", "I study at night.", "Never drop do/does.", "Where does he keep notes?", "___ does the lesson begin? (At 9:00)", listOf("Where", "When", "Who", "Why"), 1, "Use 'When' for time."),
        GrammarRule("prepositions", 6, "Prepositions (in/on/at)", "At = exact time, On = days, In = months/years.", "We meet on Friday at 4.", "Do not use before 'every'.", "Is it in your bag?", "The train arrives ___ 6:30 PM.", listOf("in", "on", "at", "by"), 2, "Clock times always take 'at'."),
        GrammarRule("past-simple", 7, "Past Simple", "Completed past actions. Use did + base verb in questions/negatives.", "We visited yesterday.", "He did not go.", "Did you hear it?", "Did she ___ home early?", listOf("went", "go", "goes", "going"), 1, "Always use the base verb 'go' after 'Did'."),
        GrammarRule("passive", 8, "Present Simple Passive", "am/is/are + past participle (V3).", "Notes are saved locally.", "Data is not uploaded.", "Is this bread baked daily?", "These devices ___ carefully.", listOf("are checked", "is check", "check", "checked are"), 0, "Plural passive uses 'are' + V3.")
    )

    val readingTitle = "A quiet morning routine"
    val readingBody = "Every weekday Daniel wakes up at half past six and opens the window to let in a cool breeze. He prepares warm tea, checks his daily schedule, and studies ten English words offline before leaving home. Because there are no distractions, he remembers each definition calmly and keeps steady progress."
}
