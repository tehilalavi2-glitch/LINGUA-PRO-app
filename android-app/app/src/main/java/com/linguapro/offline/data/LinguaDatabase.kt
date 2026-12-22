package com.linguapro.offline.data

import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.RoomDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "vocabulary")
data class VocabularyEntity(
    @PrimaryKey val id: String,
    val word: String,
    val definition: String,
    val example: String,
    val topic: String,
    val difficulty: String,
    val status: String = "New",
    val correctCount: Int = 0,
    val incorrectCount: Int = 0,
    val consecutiveCorrect: Int = 0,
    val nextReviewAt: Long = 0L
)

@Entity(tableName = "grammar_progress")
data class GrammarProgressEntity(
    @PrimaryKey val topicId: String,
    val completed: Boolean = false,
    val correctCount: Int = 0,
    val errorCount: Int = 0,
    val miniTestBestScore: Int = 0
)

@Entity(tableName = "writing_drafts")
data class WritingDraftEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    val content: String,
    val issueCount: Int,
    val updatedAt: Long
)

@Entity(tableName = "exam_results")
data class ExamResultEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val examType: String,
    val totalQuestions: Int,
    val correctCount: Int,
    val scorePercent: Int,
    val completedAt: Long
)

@Entity(tableName = "study_sessions")
data class StudySessionEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val dateKey: String,
    val module: String,
    val itemsCompleted: Int,
    val durationSeconds: Int,
    val timestamp: Long
)

@Dao
interface LinguaDao {
    @Query("SELECT * FROM vocabulary ORDER BY word ASC")
    fun observeVocabulary(): Flow<List<VocabularyEntity>>

    @Query("SELECT COUNT(*) FROM vocabulary")
    suspend fun vocabCount(): Int

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVocabulary(items: List<VocabularyEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertWord(item: VocabularyEntity)

    @Query("DELETE FROM vocabulary WHERE id = :id")
    suspend fun deleteWord(id: String)

    @Query("SELECT * FROM grammar_progress")
    fun observeGrammarProgress(): Flow<List<GrammarProgressEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertGrammarProgress(entity: GrammarProgressEntity)

    @Query("SELECT * FROM writing_drafts ORDER BY updatedAt DESC")
    fun observeDrafts(): Flow<List<WritingDraftEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertDraft(draft: WritingDraftEntity)

    @Query("DELETE FROM writing_drafts WHERE id = :id")
    suspend fun deleteDraft(id: Long)

    @Query("SELECT * FROM exam_results ORDER BY completedAt DESC")
    fun observeExamResults(): Flow<List<ExamResultEntity>>

    @Insert
    suspend fun insertExamResult(result: ExamResultEntity)

    @Query("SELECT * FROM study_sessions ORDER BY timestamp DESC LIMIT 100")
    fun observeSessions(): Flow<List<StudySessionEntity>>

    @Insert
    suspend fun insertSession(session: StudySessionEntity)

    @Query("DELETE FROM grammar_progress")
    suspend fun clearGrammarProgress()

    @Query("DELETE FROM exam_results")
    suspend fun clearExamResults()

    @Query("DELETE FROM study_sessions")
    suspend fun clearSessions()
}

@Database(
    entities = [
        VocabularyEntity::class,
        GrammarProgressEntity::class,
        WritingDraftEntity::class,
        ExamResultEntity::class,
        StudySessionEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class LinguaDatabase : RoomDatabase() {
    abstract fun dao(): LinguaDao
}
