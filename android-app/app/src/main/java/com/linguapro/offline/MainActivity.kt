package com.linguapro.offline

import android.os.Bundle
import android.speech.tts.TextToSpeech
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.lifecycleScope
import androidx.room.Room
import com.linguapro.offline.data.*
import com.linguapro.offline.logic.SmartMemoryEngine
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

private val BgCharcoal = Color(0xFF101820)
private val SurfaceDark = Color(0xFF17242D)
private val Turquoise = Color(0xFF20D6C2)
private val Silver = Color(0xFFC4CDD3)
private val InkWhite = Color(0xFFF5F8FA)
private val MutedGrey = Color(0xFF87949C)

private val LinguaScheme = darkColorScheme(
    primary = Turquoise,
    onPrimary = BgCharcoal,
    background = BgCharcoal,
    surface = SurfaceDark,
    onSurface = InkWhite,
    onBackground = InkWhite
)

class MainActivity : ComponentActivity(), TextToSpeech.OnInitListener {
    private lateinit var database: LinguaDatabase
    private var tts: TextToSpeech? = null
    private var ttsReady by mutableStateOf(false)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        database = Room.databaseBuilder(
            applicationContext,
            LinguaDatabase::class.java,
            "lingua_pro_offline.db"
        ).build()

        lifecycleScope.launch {
            if (database.dao().vocabCount() == 0) {
                database.dao().insertVocabulary(SeedContent.initialVocabulary)
            }
        }

        tts = TextToSpeech(this, this)

        setContent {
            MaterialTheme(colorScheme = LinguaScheme) {
                Surface(modifier = Modifier.fillMaxSize(), color = BgCharcoal) {
                    LinguaProApp(
                        dao = database.dao(),
                        ttsReady = ttsReady,
                        onSpeak = { text ->
                            if (ttsReady) {
                                tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "lingua_utter")
                            }
                        }
                    )
                }
            }
        }
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val result = tts?.setLanguage(Locale.US)
            ttsReady = result != TextToSpeech.LANG_MISSING_DATA && result != TextToSpeech.LANG_NOT_SUPPORTED
        }
    }

    override fun onDestroy() {
        tts?.stop()
        tts?.shutdown()
        super.onDestroy()
    }
}

private enum class Screen(val label: String) {
    HOME("Home"),
    VOCAB("Vocab"),
    GRAMMAR("Grammar"),
    MORE("More")
}

@Composable
private fun LinguaProApp(
    dao: LinguaDao,
    ttsReady: Boolean,
    onSpeak: (String) -> Unit
) {
    val scope = rememberCoroutineScope()
    val vocab by dao.observeVocabulary().collectAsState(initial = emptyList())
    val grammarProgress by dao.observeGrammarProgress().collectAsState(initial = emptyList())
    val drafts by dao.observeDrafts().collectAsState(initial = emptyList())
    val exams by dao.observeExamResults().collectAsState(initial = emptyList())
    val sessions by dao.observeSessions().collectAsState(initial = emptyList())

    var activeTab by remember { mutableStateOf(Screen.HOME) }
    var moreSub by remember { mutableStateOf<String?>(null) }

    val todayKey = remember { SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()) }

    fun logSession(module: String, items: Int) {
        scope.launch {
            dao.insertSession(
                StudySessionEntity(
                    dateKey = todayKey,
                    module = module,
                    itemsCompleted = items,
                    durationSeconds = 60,
                    timestamp = System.currentTimeMillis()
                )
            )
        }
    }

    Scaffold(
        containerColor = BgCharcoal,
        bottomBar = {
            NavigationBar(containerColor = SurfaceDark) {
                Screen.entries.forEach { screen ->
                    NavigationBarItem(
                        selected = activeTab == screen,
                        onClick = {
                            activeTab = screen
                            if (screen != Screen.MORE) moreSub = null
                        },
                        icon = { Text(screen.label.take(1), fontWeight = FontWeight.Bold) },
                        label = { Text(screen.label, fontSize = 11.sp) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = BgCharcoal,
                            selectedTextColor = Turquoise,
                            indicatorColor = Turquoise,
                            unselectedIconColor = MutedGrey,
                            unselectedTextColor = MutedGrey
                        )
                    )
                }
            }
        }
    ) { padding ->
        Box(modifier = Modifier.fillMaxSize().padding(padding).padding(14.dp)) {
            when (activeTab) {
                Screen.HOME -> HomeScreen(vocab, grammarProgress, sessions, onGoVocab = { activeTab = Screen.VOCAB })
                Screen.VOCAB -> VocabScreen(vocab, ttsReady, onSpeak) { updated, ok ->
                    scope.launch {
                        dao.upsertWord(SmartMemoryEngine.nextProgress(updated, ok))
                        logSession("vocabulary", 1)
                    }
                }
                Screen.GRAMMAR -> GrammarScreen(grammarProgress) { rule, ok ->
                    scope.launch {
                        val existing = grammarProgress.find { it.topicId == rule.id }
                            ?: GrammarProgressEntity(rule.id)
                        dao.upsertGrammarProgress(
                            existing.copy(
                                completed = existing.completed || ok,
                                correctCount = existing.correctCount + if (ok) 1 else 0,
                                errorCount = existing.errorCount + if (ok) 0 else 1,
                                miniTestBestScore = maxOf(existing.miniTestBestScore, if (ok) 100 else 0)
                            )
                        )
                        logSession("grammar", 1)
                    }
                }
                Screen.MORE -> when (moreSub) {
                    "writing" -> WritingScreen(drafts, onBack = { moreSub = null }) { title, body, issues ->
                        scope.launch {
                            dao.upsertDraft(
                                WritingDraftEntity(
                                    title = title,
                                    content = body,
                                    issueCount = issues,
                                    updatedAt = System.currentTimeMillis()
                                )
                            )
                            logSession("writing", 1)
                        }
                    }
                    "reading" -> ReadingScreen(onBack = { moreSub = null }, ttsReady = ttsReady, onSpeak = onSpeak)
                    "settings" -> SettingsScreen(
                        ttsReady = ttsReady,
                        onBack = { moreSub = null },
                        onReset = {
                            scope.launch {
                                dao.clearGrammarProgress()
                                dao.clearExamResults()
                                dao.clearSessions()
                            }
                        }
                    )
                    else -> MoreMenu(examsCount = exams.size, draftsCount = drafts.size) { moreSub = it }
                }
            }
        }
    }
}

@Composable
private fun HomeScreen(
    vocab: List<VocabularyEntity>,
    grammar: List<GrammarProgressEntity>,
    sessions: List<StudySessionEntity>,
    onGoVocab: () -> Unit
) {
    val mastered = vocab.count { it.status == "Mastered" }
    val needsReview = vocab.count { it.status == "Needs review" }
    val grammarDone = grammar.count { it.completed }

    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Text("LINGUA PRO", fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
            Text("Personal Offline English Lab · Android 9+", fontSize = 12.sp, color = MutedGrey)
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), shape = RoundedCornerShape(16.dp)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Recommended next step", fontSize = 12.sp, color = Turquoise)
                    Text(
                        if (needsReview > 0) "Review $needsReview difficult words" else "Practice daily flashcards",
                        fontSize = 18.sp, fontWeight = FontWeight.SemiBold, color = InkWhite
                    )
                    Text("100% offline · All learning data stays on this device.", fontSize = 13.sp, color = Silver)
                    Spacer(Modifier.height(4.dp))
                    Button(
                        onClick = onGoVocab,
                        colors = ButtonDefaults.buttonColors(containerColor = Turquoise, contentColor = BgCharcoal),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Start review", fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                StatCard("Words", "${vocab.size}", "$mastered mastered", Modifier.weight(1f))
                StatCard("Grammar", "$grammarDone/${SeedContent.grammarRules.size}", "${sessions.size} sessions", Modifier.weight(1f))
            }
        }
    }
}

@Composable
private fun StatCard(title: String, value: String, sub: String, modifier: Modifier = Modifier) {
    Card(modifier = modifier, colors = CardDefaults.cardColors(containerColor = SurfaceDark), shape = RoundedCornerShape(16.dp)) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, fontSize = 12.sp, color = MutedGrey)
            Text(value, fontSize = 24.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
            Text(sub, fontSize = 11.sp, color = MutedGrey)
        }
    }
}

@Composable
private fun VocabScreen(
    vocab: List<VocabularyEntity>,
    ttsReady: Boolean,
    onSpeak: (String) -> Unit,
    onRate: (VocabularyEntity, Boolean) -> Unit
) {
    var index by remember { mutableIntStateOf(0) }
    var revealed by remember { mutableStateOf(false) }

    if (vocab.isEmpty()) {
        Text("Loading offline vocabulary...", color = MutedGrey)
        return
    }
    val word = vocab[index % vocab.size]

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Vocabulary Lab", fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
        Text("${word.topic} · ${word.difficulty} · ${word.status}", fontSize = 12.sp, color = MutedGrey)

        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = SurfaceDark),
            shape = RoundedCornerShape(16.dp)
        ) {
            Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(word.word, fontSize = 28.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
                if (ttsReady) {
                    TextButton(onClick = { onSpeak(word.word) }) {
                        Text("Listen (offline voice)", color = Turquoise)
                    }
                } else {
                    Text("No offline English TTS voice installed.", fontSize = 11.sp, color = MutedGrey)
                }
                if (revealed) {
                    Text(word.definition, fontSize = 15.sp, color = Silver)
                    Text("“${word.example}”", fontSize = 13.sp, color = MutedGrey)
                } else {
                    Text("Tap Reveal to check definition.", fontSize = 13.sp, color = MutedGrey)
                }
            }
        }

        if (!revealed) {
            Button(
                onClick = { revealed = true },
                modifier = Modifier.fillMaxWidth().height(48.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Turquoise, contentColor = BgCharcoal)
            ) {
                Text("Reveal definition", fontWeight = FontWeight.SemiBold)
            }
        } else {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(
                    onClick = {
                        onRate(word, false)
                        revealed = false
                        index += 1
                    },
                    modifier = Modifier.weight(1f).height(48.dp)
                ) {
                    Text("Needs review", color = Color(0xFFE86A6A))
                }
                Button(
                    onClick = {
                        onRate(word, true)
                        revealed = false
                        index += 1
                    },
                    modifier = Modifier.weight(1f).height(48.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Turquoise, contentColor = BgCharcoal)
                ) {
                    Text("I knew it", fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
private fun GrammarScreen(
    progress: List<GrammarProgressEntity>,
    onAnswer: (SeedContent.GrammarRule, Boolean) -> Unit
) {
    var selected by remember { mutableStateOf<SeedContent.GrammarRule?>(null) }
    var feedback by remember { mutableStateOf<String?>(null) }

    val rule = selected
    if (rule != null) {
        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            item {
                TextButton(onClick = { selected = null; feedback = null }) {
                    Text("← All grammar units", color = Turquoise)
                }
                Text("${rule.number}. ${rule.title}", fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
                Text(rule.summary, fontSize = 13.sp, color = Silver)
            }
            item {
                Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), shape = RoundedCornerShape(14.dp)) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("+ ${rule.examplePos}", color = Color(0xFF45C996), fontSize = 13.sp)
                        Text("- ${rule.exampleNeg}", color = Color(0xFFE86A6A), fontSize = 13.sp)
                        Text("? ${rule.exampleQ}", color = Turquoise, fontSize = 13.sp)
                    }
                }
            }
            item {
                Text(rule.question, fontSize = 16.sp, fontWeight = FontWeight.Medium, color = InkWhite)
            }
            items(rule.options.withIndex().toList()) { (idx, opt) ->
                Button(
                    onClick = {
                        val ok = idx == rule.correctIndex
                        feedback = if (ok) "Correct! ${rule.explanation}" else "Check rule: ${rule.explanation}"
                        onAnswer(rule, ok)
                    },
                    modifier = Modifier.fillMaxWidth().height(46.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = SurfaceDark, contentColor = InkWhite)
                ) {
                    Text(opt)
                }
            }
            if (feedback != null) {
                item {
                    Text(feedback ?: "", fontSize = 13.sp, color = Turquoise)
                }
            }
        }
        return
    }

    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Text("Grammar Master", fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
        }
        items(SeedContent.grammarRules) { item ->
            val p = progress.find { it.topicId == item.id }
            Card(
                modifier = Modifier.fillMaxWidth().clickable { selected = item },
                colors = CardDefaults.cardColors(containerColor = SurfaceDark),
                shape = RoundedCornerShape(14.dp)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        "${item.number}. ${item.title}",
                        fontSize = 15.sp, fontWeight = FontWeight.Medium, color = InkWhite
                    )
                    Text(
                        "${item.summary} · ${if (p?.completed == true) "Completed" else "Pending"}",
                        fontSize = 12.sp, color = MutedGrey
                    )
                }
            }
        }
    }
}

@Composable
private fun MoreMenu(examsCount: Int, draftsCount: Int, onPick: (String) -> Unit) {
    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { Text("Skills & Tools", fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = InkWhite) }
        val entries = listOf(
            "reading" to "Reading Center",
            "writing" to "Writing Desk ($draftsCount drafts)",
            "settings" to "Settings & Offline Info ($examsCount exams)"
        )
        items(entries) { (id, label) ->
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(SurfaceDark, RoundedCornerShape(14.dp))
                    .clickable { onPick(id) }
                    .padding(18.dp)
            ) {
                Text(label, fontSize = 15.sp, color = InkWhite)
            }
        }
    }
}

@Composable
private fun ReadingScreen(onBack: () -> Unit, ttsReady: Boolean, onSpeak: (String) -> Unit) {
    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            TextButton(onClick = onBack) { Text("← Back", color = Turquoise) }
            Text(SeedContent.readingTitle, fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), shape = RoundedCornerShape(16.dp)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(SeedContent.readingBody, fontSize = 16.sp, lineHeight = 25.sp, color = Silver)
                    if (ttsReady) {
                        TextButton(onClick = { onSpeak(SeedContent.readingBody) }) {
                            Text("Read aloud (offline voice)", color = Turquoise)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun WritingScreen(
    drafts: List<WritingDraftEntity>,
    onBack: () -> Unit,
    onSave: (String, String, Int) -> Unit
) {
    var text by remember { mutableStateOf("") }
    var checked by remember { mutableStateOf<Pair<String, List<String>>?>(null) }

    LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            TextButton(onClick = onBack) { Text("← Back", color = Turquoise) }
            Text("Writing Desk", fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
        }
        item {
            OutlinedTextField(
                value = text,
                onValueChange = { text = it },
                placeholder = { Text("Write a sentence...") },
                modifier = Modifier.fillMaxWidth().height(120.dp)
            )
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(onClick = { checked = SmartMemoryEngine.checkSentenceRules(text) }) {
                    Text("Check rules")
                }
                OutlinedButton(onClick = {
                    val res = SmartMemoryEngine.checkSentenceRules(text)
                    onSave("Draft", text, res.second.size)
                    text = ""
                }) {
                    Text("Save draft", color = Turquoise)
                }
            }
        }
        checked?.let { (fixed, notes) ->
            item {
                Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark)) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Suggested: $fixed", color = Color(0xFF45C996), fontSize = 14.sp)
                        notes.forEach { n -> Text("• $n", color = MutedGrey, fontSize = 12.sp) }
                    }
                }
            }
        }
        items(drafts) { d ->
            Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark)) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text(d.content, color = InkWhite, fontSize = 13.sp)
                    Text("${d.issueCount} rule notes", color = MutedGrey, fontSize = 11.sp)
                }
            }
        }
    }
}

@Composable
private fun SettingsScreen(ttsReady: Boolean, onBack: () -> Unit, onReset: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        TextButton(onClick = onBack) { Text("← Back", color = Turquoise) }
        Text("Settings & Status", fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = InkWhite)
        Card(colors = CardDefaults.cardColors(containerColor = SurfaceDark), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Offline Mode: Active (no INTERNET permission)", color = Color(0xFF45C996), fontSize = 13.sp)
                Text("English TTS Voice: ${if (ttsReady) "Installed" else "Unavailable on device"}", color = Silver, fontSize = 13.sp)
                Text("Target Device: Android 9+ / Oilsky M303 Pro", color = MutedGrey, fontSize = 12.sp)
            }
        }
        Button(
            onClick = onReset,
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE86A6A), contentColor = BgCharcoal)
        ) {
            Text("Reset stored progress")
        }
    }
}
