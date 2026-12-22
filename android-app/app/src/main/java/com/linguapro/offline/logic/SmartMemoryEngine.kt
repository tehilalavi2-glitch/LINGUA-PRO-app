package com.linguapro.offline.logic

import com.linguapro.offline.data.VocabularyEntity

object SmartMemoryEngine {
    private const val DAY_MS = 24L * 60L * 60L * 1000L

    fun nextProgress(word: VocabularyEntity, isCorrect: Boolean, nowMs: Long = System.currentTimeMillis()): VocabularyEntity {
        if (!isCorrect) {
            return word.copy(
                status = "Needs review",
                incorrectCount = word.incorrectCount + 1,
                consecutiveCorrect = 0,
                nextReviewAt = nowMs + 10L * 60L * 1000L
            )
        }
        val streak = word.consecutiveCorrect + 1
        val (status, delay) = when {
            streak >= 5 -> "Mastered" to 14L * DAY_MS
            streak >= 3 -> "Almost mastered" to 4L * DAY_MS
            streak == 2 -> "Learning" to DAY_MS
            else -> "Learning" to 6L * 60L * 60L * 1000L
        }
        return word.copy(
            status = status,
            correctCount = word.correctCount + 1,
            consecutiveCorrect = streak,
            nextReviewAt = nowMs + delay
        )
    }

    fun checkSentenceRules(raw: String): Pair<String, List<String>> {
        var text = raw.trim()
        if (text.isEmpty()) return "" to emptyList()
        val notes = mutableListOf<String>()

        if (text.first().isLowerCase()) {
            text = text.replaceFirstChar { it.uppercaseChar() }
            notes.add("Start every English sentence with a capital letter.")
        }
        val heDont = Regex("\\b(he|she|it)\\s+(don't|do not)\\b", RegexOption.IGNORE_CASE)
        if (heDont.containsMatchIn(text)) {
            text = heDont.replace(text) { "${it.groupValues[1]} does not" }
            notes.add("Use 'does not' with he, she, or it.")
        }
        val doSingular = Regex("\\bDo\\s+(he|she|it)\\b")
        if (doSingular.containsMatchIn(text)) {
            text = doSingular.replace(text) { "Does ${it.groupValues[1]}" }
            notes.add("Use 'Does' in questions with he, she, or it.")
        }
        val amAgree = Regex("\\bI\\s+am\\s+agree\\b", RegexOption.IGNORE_CASE)
        if (amAgree.containsMatchIn(text)) {
            text = amAgree.replace(text, "I agree")
            notes.add("'Agree' is already a verb; omit 'am'.")
        }
        if (!text.endsWith(".") && !text.endsWith("?") && !text.endsWith("!")) {
            val isQuestion = Regex("^(Do|Does|Did|Are|Is|Where|When|Why|What|Who|How)\\b", RegexOption.IGNORE_CASE).containsMatchIn(text)
            text += if (isQuestion) "?" else "."
            notes.add("Added missing ending punctuation.")
        }
        return text to notes
    }
}
