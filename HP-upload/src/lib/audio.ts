/**
 * 音まわり。
 *
 * 音源ファイルは1バイトも持たず、すべて WebAudio で合成する。
 * 読み込み容量ゼロで、明るいポップなループを鳴らせる。
 *
 * 要件 FR-13 / §12.4: 初期状態は必ずOFF。
 * ユーザーがサウンドをONにするまで AudioContext を作らない。
 *
 * ▼ 設計の理由
 * 最初は持続音（ドローン）で環境音を作っていたが、
 * ゆっくり揺れる持続音はホラー音楽そのものの作り方で、
 * どれだけ明るい和音を使っても怖く聞こえてしまう。
 * そこで、音が明るく聞こえる3つの条件を満たす作りに変えた:
 *   1. 一定のテンポがある（リズムがないと不安に聞こえる）
 *   2. 短く切れる音を使う（伸びる音は緊張を生む）
 *   3. 歌える短いメロディがある
 * さらに、どうぶつの森の音楽らしくするために2つ足している:
 *   4. 一定時間ごとに曲の場面が変わる（同じ4小節が延々続かない）
 *   5. 裏拍を少し遅らせる（スウィング）。かっちりしすぎず、のんびり聞こえる
 *
 * ▼ 音量を変えたいとき
 *   全体   … enable() の master.gain（既定 0.22）
 *   曲だけ … MUSIC_LEVEL
 *   曲の中の各パート … scheduleStep() の pluck / shaker に渡している数値
 *   効果音 … playPickup / playChime / playTouch / playFanfare の第3引数
 */

/** 曲全体の音量。効果音より控えめにして、背景に置く */
const MUSIC_LEVEL = 0.9;

/** テンポ。少し速めにすると軽やかになる */
const BPM = 108;
/** 8分音符1つぶんの秒数 */
const STEP_SECONDS = 30 / BPM;
/** 4小節 = 32ステップで1ループ */
const STEPS_PER_LOOP = 32;
/**
 * 先読みしてスケジュールする秒数。
 * 別のタブを見ているあいだ setInterval は1秒に1回まで間引かれるので、
 * それでも音が途切れないよう長めに取っている。
 */
const LOOKAHEAD = 1.4;
/** スケジューラを回す間隔（ms） */
const TICK_MS = 120;

type Chord = {
  /** アルペジオに使う4音（低い順） */
  notes: [number, number, number, number];
  /** ベース */
  bass: number;
};

/**
 * 曲の場面。1つが4小節。
 * 7thや9thを混ぜた、少しジャズ寄りの和音にしている。
 * 一定時間で次の場面へ移るので、聞き続けても同じところをぐるぐるしない。
 */
const SECTIONS: Chord[][] = [
  // A: Cmaj7 - Am7 - Dm7 - G7（いちばん明るい場面）
  [
    { notes: [261.63, 329.63, 392.0, 493.88], bass: 130.81 },
    { notes: [261.63, 329.63, 440.0, 523.25], bass: 110.0 },
    { notes: [293.66, 349.23, 440.0, 523.25], bass: 146.83 },
    { notes: [293.66, 349.23, 392.0, 493.88], bass: 98.0 },
  ],
  // B: Fmaj7 - Em7 - Dm7 - Cmaj7（少し落ち着く場面）
  [
    { notes: [261.63, 349.23, 440.0, 523.25], bass: 87.31 },
    { notes: [246.94, 329.63, 392.0, 493.88], bass: 82.41 },
    { notes: [293.66, 349.23, 440.0, 523.25], bass: 146.83 },
    { notes: [261.63, 329.63, 392.0, 493.88], bass: 130.81 },
  ],
  // C: Am7 - D7 - Gmaj7 - Cmaj7（ひとつ転がる場面）
  [
    { notes: [261.63, 329.63, 440.0, 523.25], bass: 110.0 },
    { notes: [293.66, 369.99, 440.0, 587.33], bass: 146.83 },
    { notes: [293.66, 392.0, 493.88, 587.33], bass: 98.0 },
    { notes: [261.63, 329.63, 392.0, 493.88], bass: 130.81 },
  ],
  // D: Cmaj7 - A7 - Dm7 - G7（少しだけ緊張してから戻る）
  [
    { notes: [261.63, 329.63, 392.0, 493.88], bass: 130.81 },
    { notes: [277.18, 329.63, 440.0, 554.37], bass: 110.0 },
    { notes: [293.66, 349.23, 440.0, 523.25], bass: 146.83 },
    { notes: [293.66, 349.23, 392.0, 493.88], bass: 98.0 },
  ],
];

/** 何ループで次の場面へ移るか（1ループ = 4小節 ≒ 9秒） */
const LOOPS_PER_SECTION = 4;

/** 裏拍をどれだけ遅らせるか（8分音符に対する割合） */
const SWING = 0.16;

/** 1小節8ステップぶんの、跳ねるアルペジオの並び */
const ARPEGGIO = [0, 2, 1, 3, 2, 1, 2, 3];

/** メロディ。ドレミソラの5音だけを使うと、外れずに明るく響く */
const MELODY: Record<number, number> = {
  0: 659.25, // E5
  2: 783.99, // G5
  4: 880.0, // A5
  7: 783.99, // G5
  8: 587.33, // D5
  10: 659.25, // E5
  12: 783.99, // G5
  16: 880.0, // A5
  18: 1046.5, // C6
  20: 880.0, // A5
  22: 783.99, // G5
  24: 523.25, // C5
  26: 587.33, // D5
  28: 659.25, // E5
};

/** かけらを拾うたびに1音ずつ上がる。7音そろうと1オクターブ上のドに届く */
const PICKUP_SCALE = [
  523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66,
];

class SpaceAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;

  private timer: number | null = null;
  private nextStepTime = 0;
  private step = 0;
  private loopIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.context) return this.context;

    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;

    const context = new Ctor();

    const master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    const musicGain = context.createGain();
    musicGain.gain.value = MUSIC_LEVEL;
    musicGain.connect(master);

    // シェイカー用の短いノイズ
    const buffer = context.createBuffer(
      1,
      Math.floor(context.sampleRate * 0.2),
      context.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    this.context = context;
    this.master = master;
    this.musicGain = musicGain;
    this.noiseBuffer = buffer;
    return context;
  }

  /**
   * 弾いたような音。立ち上がりが速く、すぐ減衰する。
   * 伸ばさないことが、明るく聞こえるかどうかを決める。
   */
  private pluck(
    frequency: number,
    at: number,
    duration: number,
    volume: number,
    destination: AudioNode,
    type: OscillatorType = "triangle",
  ) {
    const context = this.context;
    if (!context) return;

    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency;

    // 減衰に合わせてフィルタも閉じると、木琴のような丸い音になる
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(frequency * 7 + 900, at);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(frequency * 1.6, 200),
      at + duration,
    );

    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    oscillator.start(at);
    oscillator.stop(at + duration + 0.05);
  }

  /** 軽いシェイカー。刻みがあるだけで曲が前に進んで聞こえる */
  private shaker(at: number, volume: number) {
    const context = this.context;
    if (!context || !this.noiseBuffer || !this.musicGain) return;

    const source = context.createBufferSource();
    source.buffer = this.noiseBuffer;

    const highpass = context.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 6500;

    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);

    source.connect(highpass);
    highpass.connect(gain);
    gain.connect(this.musicGain);
    source.start(at);
    source.stop(at + 0.1);
  }

  private scheduleStep(step: number, at: number) {
    const music = this.musicGain;
    if (!music) return;

    const bar = Math.floor(step / 8);
    const inBar = step % 8;
    const section =
      SECTIONS[
        Math.floor(this.loopIndex / LOOPS_PER_SECTION) % SECTIONS.length
      ];
    const chord = section[bar];

    // 裏拍を少し遅らせて、のんびりした跳ね方にする
    const swung = inBar % 2 === 1 ? at + STEP_SECONDS * SWING : at;

    // アルペジオ（曲の推進力）
    this.pluck(chord.notes[ARPEGGIO[inBar]], swung, 0.34, 0.13, music);

    // ベースは1拍目と3拍目だけ。ここは遅らせない（土台なので）
    if (inBar === 0 || inBar === 4) {
      this.pluck(chord.bass, at, 0.5, 0.19, music, "triangle");
    }

    // 刻み。裏拍を少しだけ強くして跳ねさせる
    this.shaker(swung, inBar % 2 === 1 ? 0.028 : 0.014);

    // メロディは1ループおきに入れて、聴き疲れないようにする。
    // 場面によってオクターブを変えると、同じ旋律でも表情が変わる。
    if (this.loopIndex % 2 === 1) {
      const note = MELODY[step];
      if (note) {
        const sectionIndex =
          Math.floor(this.loopIndex / LOOPS_PER_SECTION) % SECTIONS.length;
        const octave = sectionIndex === 1 ? 0.5 : 1;
        this.pluck(note * octave, swung, 0.62, 0.15, music, "sine");
      }
    }
  }

  private tick = () => {
    const context = this.context;
    if (!context || !this.enabled) return;

    /*
     * タブが裏に回るなどでスケジューラが大きく遅れたときは、
     * 過去の時刻に音を積まないよう、現在時刻へ位置を合わせ直す。
     * これをしないと、戻ってきた瞬間に溜まった音が一斉に鳴る。
     */
    if (this.nextStepTime < context.currentTime) {
      this.nextStepTime = context.currentTime + 0.05;
    }

    while (this.nextStepTime < context.currentTime + LOOKAHEAD) {
      this.scheduleStep(this.step, this.nextStepTime);
      this.nextStepTime += STEP_SECONDS;
      this.step += 1;
      if (this.step >= STEPS_PER_LOOP) {
        this.step = 0;
        this.loopIndex += 1;
      }
    }
  };

  /** ユーザー操作の中から呼ぶこと */
  enable() {
    const context = this.ensureContext();
    if (!context || !this.master) return;

    this.enabled = true;
    void context.resume();

    this.master.gain.cancelScheduledValues(context.currentTime);
    this.master.gain.setTargetAtTime(0.22, context.currentTime, 0.5);

    if (this.timer === null) {
      this.step = 0;
      this.loopIndex = 0;
      this.nextStepTime = context.currentTime + 0.1;
      this.tick();
      this.timer = window.setInterval(this.tick, TICK_MS);
    }
  }

  disable() {
    this.enabled = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    const context = this.context;
    if (!context || !this.master) return;
    this.master.gain.cancelScheduledValues(context.currentTime);
    this.master.gain.setTargetAtTime(0, context.currentTime, 0.25);
  }

  /** ベルを1音。倍音を重ねて、丸く明るい音にする */
  private bell(frequency: number, when: number, volume: number, decay = 1.4) {
    const context = this.context;
    if (!context || !this.master) return;
    const start = context.currentTime + when;

    [1, 2, 3.01].forEach((ratio, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = index === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency * ratio;

      const gain = context.createGain();
      const peak = volume * (index === 0 ? 1 : index === 1 ? 0.26 : 0.1);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);

      oscillator.connect(gain);
      gain.connect(this.master!);
      oscillator.start(start);
      oscillator.stop(start + decay + 0.1);
    });
  }

  /** 星のかけらを拾った音。拾うほど音階が上がっていく */
  playPickup(step: number) {
    if (!this.enabled) return;
    const frequency =
      PICKUP_SCALE[Math.min(Math.max(step, 0), PICKUP_SCALE.length - 1)];
    this.bell(frequency, 0, 0.42, 1.1);
    this.bell(frequency * 2, 0.05, 0.12, 0.7);
  }

  /** 何かを見つけたときの、やわらかい2音 */
  playChime() {
    if (!this.enabled) return;
    this.bell(659.25, 0, 0.3, 1.2); // E5
    this.bell(987.77, 0.1, 0.2, 1.4); // B5
  }

  /** 惑星に触れたときの音。惑星ごとに音の高さを変える */
  playTouch(index: number) {
    if (!this.enabled) return;
    const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99];
    this.bell(scale[index % scale.length], 0, 0.32, 1.1);
  }

  /** 7つそろったときの上昇アルペジオ */
  playFanfare() {
    if (!this.enabled) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((frequency, index) => {
      this.bell(frequency, index * 0.1, 0.4, 1.8);
    });
  }

  dispose() {
    this.disable();
    void this.context?.close();
    this.context = null;
    this.master = null;
    this.musicGain = null;
    this.noiseBuffer = null;
  }
}

export const spaceAudio = new SpaceAudio();
