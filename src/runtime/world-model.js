/**
 * app/src/runtime/world-model.js
 * Declarative Code World Model (CWM) for Genius Makers Chapter 1 (GENESIS).
 *
 * Implements the three research features for Interactive 3D Code:
 *  1. Entity-level physical properties (mass_kg, friction, restitution, material_class, articulation)
 *  2. PDDL-style Precondition -> Effect causal transition dispatcher with honest failure reasons
 *  3. Cross-scene & cross-region persistent world state + invariant verification (survives Tab archive navigation!)
 *
 * Zero DOM / Three.js dependency: testable directly in Node (`tests/sim/world-model.test.mjs`) and browser runtime.
 */
import { MATERIAL_PHYSICS } from './physics.js';

function createInitialEntities() {
  return {
    // === S0: Oak Archive Opening ===
    'archive.card_box': {
      id: 'archive.card_box',
      scene: 'S0',
      location: 's0.oak_desk_left',
      physics: { mass_kg: 1.4, ...MATERIAL_PHYSICS.oak_wood, material_class: 'oak_wood', articulation: { type: 'drawer_deck', axis: 'y', range_m: [0, 0.08] } },
      state: { cards_filed: 0, total_cards: 10, s1_extracted: false },
    },
    's0.title_card': {
      id: 's0.title_card',
      scene: 'S0',
      location: 's0.card_stand',
      physics: { mass_kg: 0.02, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'pickable', axis: 'y', range_m: [0, 0.25] } },
      state: { opened: false },
    },

    // === S1: 1958 Washington Weather Bureau IBM 704 ===
    's1.ibm704_console': {
      id: 's1.ibm704_console',
      scene: 'S1',
      location: 's1.mainframe_bay',
      physics: { mass_kg: 2400, ...MATERIAL_PHYSICS.hammered_steel, material_class: 'hammered_steel', articulation: { type: 'static_console' } },
      state: { power: 'on', cards_fed: 0, manual_cards_fed: 0, converged: false, converged_at_card: null, recent_acc: 0.5, history: [] },
    },
    's1.batch_lever': {
      id: 's1.batch_lever',
      scene: 'S1',
      location: 's1.card_reader_right',
      physics: { mass_kg: 0.65, ...MATERIAL_PHYSICS.brass, material_class: 'brass', articulation: { type: 'revolute_lever', axis: 'x', range_rad: [-0.45, 0.55] } },
      state: { locked: true, pulls: 0 },
    },
    's1.nyt_clipping': {
      id: 's1.nyt_clipping',
      scene: 'S1',
      location: 'off_desk_press_room',
      physics: { mass_kg: 0.14, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'rigid_sheet' } },
      state: { delivered: false, read: false },
    },

    // === S2: 1958 Washington Café ===
    's2.silver_pitcher': {
      id: 's2.silver_pitcher',
      scene: 'S2',
      location: 's2.bistro_table',
      physics: { mass_kg: 0.34, ...MATERIAL_PHYSICS.sterling_silver, material_class: 'sterling_silver', articulation: { type: 'revolute_free', axis: 'y', range_rad: [-Infinity, Infinity] } },
      state: { angle_rad: 0, rotations: 0, inspected: false },
    },
    's2.july_clipping': {
      id: 's2.july_clipping',
      scene: 'S2',
      location: 's2.bistro_table_right',
      physics: { mass_kg: 0.01, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'planar_slide', axis: 'z', range_m: [-0.26, 0.14] } },
      state: { pushed_to_rosenblatt: false },
    },
    's2.reporter_notebook': {
      id: 's2.reporter_notebook',
      scene: 'S2',
      location: 's2.bistro_table_left',
      physics: { mass_kg: 0.18, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'hinge_cover', axis: 'y', range_rad: [0, Math.PI] } },
      state: { open: false, limits_asked: false },
    },
    's2.new_yorker_issue': {
      id: 's2.new_yorker_issue',
      scene: 'S2',
      location: 'off_table_pocket',
      physics: { mass_kg: 0.12, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'hinge_cover', axis: 'y', range_rad: [0, Math.PI] } },
      state: { on_table: false, open: false },
    },

    // === S3: 1960–1962 Buffalo Mark I Perceptron ===
    's3.easel': {
      id: 's3.easel',
      scene: 'S3',
      location: 's3.wooden_easel',
      physics: { mass_kg: 0.48, ...MATERIAL_PHYSICS.oak_wood, material_class: 'oak_wood', articulation: { type: 'slot_mount', axis: 'y', range_m: [0, 0.18] } },
      state: { mounted_card: null, dataset: 'printed', printed_acc: 0.5, handwritten_acc: null, steps: 0, beat: 's3.b01' },
    },
    's3.feedback_toggle': {
      id: 's3.feedback_toggle',
      scene: 'S3',
      location: 's3.bench_center',
      physics: { mass_kg: 1.15, ...MATERIAL_PHYSICS.hammered_steel, material_class: 'hammered_steel', articulation: { type: 'detent_toggle', axis: 'z', range_rad: [-0.36, 0.36] } },
      state: { position: 'neutral' },
    },
    's3.patchboard': {
      id: 's3.patchboard',
      scene: 'S3',
      location: 's3.mark1_rack_left',
      physics: { mass_kg: 0.08, ...MATERIAL_PHYSICS.braided_cable, material_class: 'braided_cable', articulation: { type: 'detachable_cable', count: 8 } },
      state: {
        cords_connected: 8,
        // Each cord tracks connected flag and target destination jack (supports cross-port replugging!)
        cords: [
          { idx: 0, connected: true, dest_jack: 0 },
          { idx: 1, connected: true, dest_jack: 1 },
          { idx: 2, connected: true, dest_jack: 2 },
          { idx: 3, connected: true, dest_jack: 3 },
          { idx: 4, connected: true, dest_jack: 4 },
          { idx: 5, connected: true, dest_jack: 5 },
          { idx: 6, connected: true, dest_jack: 6 },
          { idx: 7, connected: true, dest_jack: 7 },
        ],
        unplug_retrained: false,
      },
    },
    's3.patch_cords': {
      id: 's3.patch_cords',
      scene: 'S3',
      location: 's3.mark1_rack_left',
      physics: { mass_kg: 0.08, ...MATERIAL_PHYSICS.braided_cable, material_class: 'braided_cable', articulation: { type: 'gravity_pendulum_bundle', count: 8 } },
      state: { dangling_count: 0 },
    },
    's3.knob_bank': {
      id: 's3.knob_bank',
      scene: 'S3',
      location: 's3.mark1_rack_right',
      physics: { mass_kg: 0.16, ...MATERIAL_PHYSICS.bakelite, material_class: 'bakelite', articulation: { type: 'motor_potentiometer_array', count: 16, range_rad: [-2.4, 2.4] } },
      state: { weights: null, sim_snapshot: null, book_opened: false },
    },

    // === S4: 1966 San Juan Hilton Conference ===
    's4.program_booklet': {
      id: 's4.program_booklet',
      scene: 'S4',
      location: 's4.lap_desk',
      physics: { mass_kg: 0.11, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'hinge_cover', axis: 'y', range_rad: [0, Math.PI] } },
      state: { open: false, absent_marked: false, crumpled: false, closed_for_exit: false },
    },
    's4.minsky_figure': {
      id: 's4.minsky_figure',
      scene: 'S4',
      location: 's4.row1_left',
      physics: { mass_kg: 74, friction: 0.65, restitution: 0.05, material_class: 'cloth', articulation: { type: 'articulated_figure' } },
      state: { standing: false, challenged: false, glared_at: false },
    },

    // === S5: 1969 Two-Spot XOR Desk ===
    's5.xor_box': {
      id: 's5.xor_box',
      scene: 'S5',
      location: 's5.lab_bench_center',
      physics: { mass_kg: 4.8, ...MATERIAL_PHYSICS.hammered_steel, material_class: 'hammered_steel', articulation: { type: 'potentiometer_trio', range: [-1.8, 1.8] } },
      state: {
        beat: 's5.b01',
        mode: 'and',
        w1: 0.4,
        w2: -0.3,
        bias: -0.2,
        and_passed: false,
        xor_auto_ran: false,
        xor_manual_twists: 0,
        manual_hidden_solved: false,
      },
    },
    's5.knob_w1': {
      id: 's5.knob_w1',
      scene: 'S5',
      location: 's5.xor_box_panel',
      physics: { mass_kg: 0.04, ...MATERIAL_PHYSICS.bakelite, material_class: 'bakelite', articulation: { type: 'rotary_potentiometer', axis: 'y', range_rad: [-2.4, 2.4] } },
      state: { value: 0.4 },
    },
    's5.knob_w2': {
      id: 's5.knob_w2',
      scene: 'S5',
      location: 's5.xor_box_panel',
      physics: { mass_kg: 0.04, ...MATERIAL_PHYSICS.bakelite, material_class: 'bakelite', articulation: { type: 'rotary_potentiometer', axis: 'y', range_rad: [-2.4, 2.4] } },
      state: { value: -0.3 },
    },
    's5.knob_bias': {
      id: 's5.knob_bias',
      scene: 'S5',
      location: 's5.xor_box_panel',
      physics: { mass_kg: 0.04, ...MATERIAL_PHYSICS.bakelite, material_class: 'bakelite', articulation: { type: 'rotary_potentiometer', axis: 'y', range_rad: [-2.4, 2.4] } },
      state: { value: -0.2 },
    },
    's5.linear_graph_paper': {
      id: 's5.linear_graph_paper',
      scene: 'S5',
      location: 's5.xor_box_top',
      physics: { mass_kg: 0.015, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'direct_line_drag', axes: ['w1', 'w2', 'bias'] } },
      state: { mode: 'and' },
    },
    's5.layer2_switch': {
      id: 's5.layer2_switch',
      scene: 'S5',
      location: 's5.lab_bench_right',
      physics: { mass_kg: 1.9, ...MATERIAL_PHYSICS.brass, material_class: 'brass', articulation: { type: 'toggle_switch', axis: 'z', range_rad: [-0.35, 0.35] } },
      state: { cabled: true, switch_on: false, stalled_tested: false, hidden_delta_norm: 0 },
    },
    's5.funding_envelopes': {
      id: 's5.funding_envelopes',
      scene: 'S5',
      location: 's5.neural_net_folder',
      physics: { mass_kg: 0.09, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'planar_slide', axis: 'x', range_m: [0.42, 0.96] } },
      state: { reallocated_to_symbolic_ai: false },
    },

    // === S6: Mid-1980s Austin Cyc Branch ===
    's6.typewriter': {
      id: 's6.typewriter',
      scene: 'S6',
      location: 's6.office_desk_center',
      physics: { mass_kg: 11.2, ...MATERIAL_PHYSICS.hammered_steel, material_class: 'hammered_steel', articulation: { type: 'carriage_slider', axis: 'x', range_m: [-0.08, 0.08] } },
      state: { rules_typed: [], exceptions_count: 0 },
    },
    's6.coffee_cup': {
      id: 's6.coffee_cup',
      scene: 'S6',
      location: 's6.office_desk_left',
      physics: { mass_kg: 0.32, ...MATERIAL_PHYSICS.ceramic, material_class: 'ceramic', articulation: { type: 'rigid_body_tippable' } },
      state: { upright: true, spilled: false },
    },

    // === S7: Late 1960s Cornell Dusk Desk ===
    's7.tobermory_unit': {
      id: 's7.tobermory_unit',
      scene: 'S7',
      location: 's7.cornell_desk_left',
      physics: { mass_kg: 6.4, ...MATERIAL_PHYSICS.hammered_steel, material_class: 'hammered_steel', articulation: { type: 'toggle_switch', axis: 'x', range_rad: [-0.35, 0.35] } },
      state: { power: 'on' },
    },
    's7.rat_maze_binder': {
      id: 's7.rat_maze_binder',
      scene: 'S7',
      location: 's7.cornell_desk_center',
      physics: { mass_kg: 0.55, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'hinge_cover', axis: 'y', range_rad: [0, Math.PI] } },
      state: { open: true, verdict: 'inconclusive' },
    },
    's7.desk_lamp': {
      id: 's7.desk_lamp',
      scene: 'S7',
      location: 's7.cornell_desk_right',
      physics: { mass_kg: 1.85, ...MATERIAL_PHYSICS.brass, material_class: 'brass', articulation: { type: 'push_switch' } },
      state: { power: 'on' },
    },

    // === S8: 1971 Chesapeake Bay (strictly non-interactive per C5/C6) ===
    's8.distant_sailboat': {
      id: 's8.distant_sailboat',
      scene: 'S8',
      location: 's8.distant_bay',
      physics: { mass_kg: 820, friction: 0.08, restitution: 0.02, material_class: 'oak_wood', articulation: { type: 'hydrostatic_float', non_interactive: true } },
      state: { drift_x: -2.4, tribute_completed: false },
    },

    // === S9: Epilogue & Chapter 2 Threshold ===
    's9.xor_card': {
      id: 's9.xor_card',
      scene: 'S9',
      location: 's9.desk_stand',
      physics: { mass_kg: 0.02, ...MATERIAL_PHYSICS.cardstock, material_class: 'cardstock', articulation: { type: 'pickable', axis: 'y', range_m: [0, 0.4] } },
      state: { carried_by_player: false, last_weights: { w1: 0.4, w2: -0.3, bias: -0.2, mode: 'and' } },
    },
    's9.chapter2_door': {
      id: 's9.chapter2_door',
      scene: 'S9',
      location: 's9.north_threshold',
      physics: { mass_kg: 38.0, ...MATERIAL_PHYSICS.oak_wood, material_class: 'oak_wood', articulation: { type: 'hinge_door', axis: 'y', range_rad: [-1.15, 0] } },
      state: { open: false, hinge_angle_rad: 0 },
    },
  };
}

const CAUSAL_RULES = {
  's0.extract_archive_card': {
    scene: 'S0',
    preconditions: (w) => {
      const failed = [];
      if (w.entities['s0.title_card'].state.opened) failed.push('!s0.title_card.opened');
      return failed;
    },
    effect: (w) => {
      w.entities['s0.title_card'].state.opened = true;
      w.entities['s0.title_card'].location = 'player.hand';
      w.entities['archive.card_box'].state.s1_extracted = true;
      return ['s0.title_card', 'archive.card_box'];
    },
  },
  's1.feed_card': {
    scene: 'S1',
    preconditions: () => [],
    effect: (w, p = {}) => {
      const c = w.entities['s1.ibm704_console'].state;
      c.cards_fed = p.cards_fed ?? (c.cards_fed + 1);
      if (p.manual) c.manual_cards_fed = p.manual_cards_fed ?? (c.manual_cards_fed + 1);
      if (typeof p.recent_acc === 'number') c.recent_acc = p.recent_acc;
      if (c.manual_cards_fed >= 4) w.entities['s1.batch_lever'].state.locked = false;
      if (p.converged) {
        c.converged = true;
        c.converged_at_card = p.converged_at_card ?? c.cards_fed;
        w.entities['s1.nyt_clipping'].state.delivered = true;
        w.entities['s1.nyt_clipping'].location = 's1.bench_desktop';
      }
      return ['s1.ibm704_console', 's1.batch_lever', ...(p.converged ? ['s1.nyt_clipping'] : [])];
    },
  },
  's1.pull_batch_lever': {
    scene: 'S1',
    preconditions: (w) => {
      const failed = [];
      const c = w.entities['s1.ibm704_console'].state;
      if (c.manual_cards_fed < 4) failed.push('s1.ibm704_console.manual_cards_fed >= 4');
      if (w.entities['s1.batch_lever'].state.locked) failed.push('!s1.batch_lever.locked');
      return failed;
    },
    effect: (w, p = {}) => {
      const c = w.entities['s1.ibm704_console'].state;
      const lev = w.entities['s1.batch_lever'].state;
      lev.pulls += 1;
      if (typeof p.cards_fed === 'number') c.cards_fed = p.cards_fed;
      if (typeof p.recent_acc === 'number') c.recent_acc = p.recent_acc;
      if (p.converged) {
        c.converged = true;
        c.converged_at_card = p.converged_at_card ?? c.cards_fed;
        w.entities['s1.nyt_clipping'].state.delivered = true;
        w.entities['s1.nyt_clipping'].location = 's1.bench_desktop';
      }
      return ['s1.batch_lever', 's1.ibm704_console', ...(p.converged ? ['s1.nyt_clipping'] : [])];
    },
  },
  's2.spin_creamer': {
    scene: 'S2',
    preconditions: () => [],
    effect: (w, p = {}) => {
      const cr = w.entities['s2.silver_pitcher'].state;
      cr.rotations += 1;
      cr.inspected = true;
      if (typeof p.angle_rad === 'number') cr.angle_rad = Number(p.angle_rad.toFixed(3));
      return ['s2.silver_pitcher'];
    },
  },
  's2.push_clipping': {
    scene: 'S2',
    preconditions: () => [],
    effect: (w) => {
      w.entities['s2.july_clipping'].state.pushed_to_rosenblatt = true;
      w.entities['s2.july_clipping'].location = 's2.bistro_table_across';
      return ['s2.july_clipping'];
    },
  },
  's2.ask_limits': {
    scene: 'S2',
    preconditions: (w) => {
      const failed = [];
      if (!w.entities['s2.july_clipping'].state.pushed_to_rosenblatt) {
        failed.push('s2.july_clipping.pushed_to_rosenblatt === true');
      }
      return failed;
    },
    effect: (w) => {
      w.entities['s2.reporter_notebook'].state.open = true;
      w.entities['s2.reporter_notebook'].state.limits_asked = true;
      w.entities['s2.new_yorker_issue'].state.on_table = true;
      w.entities['s2.new_yorker_issue'].location = 's2.bistro_table_right';
      return ['s2.reporter_notebook', 's2.new_yorker_issue'];
    },
  },
  's2.open_new_yorker': {
    scene: 'S2',
    preconditions: (w) => {
      const failed = [];
      if (!w.entities['s2.new_yorker_issue'].state.on_table) failed.push('s2.new_yorker_issue.on_table === true');
      return failed;
    },
    effect: (w) => {
      w.entities['s2.new_yorker_issue'].state.open = true;
      return ['s2.new_yorker_issue'];
    },
  },
  's3.place_card': {
    scene: 'S3',
    preconditions: () => [],
    effect: (w, p = {}) => {
      const es = w.entities['s3.easel'].state;
      es.mounted_card = p.card || 'A';
      if (p.dataset) es.dataset = p.dataset;
      if (p.beat) es.beat = p.beat;
      return ['s3.easel'];
    },
  },
  's3.judge_card': {
    scene: 'S3',
    preconditions: (w) => {
      const failed = [];
      if (!w.entities['s3.easel'].state.mounted_card) failed.push('s3.easel.mounted_card != null');
      return failed;
    },
    effect: (w, p = {}) => {
      const es = w.entities['s3.easel'].state;
      es.steps += 1;
      if (typeof p.printed_acc === 'number') es.printed_acc = Number(p.printed_acc.toFixed(4));
      if (typeof p.handwritten_acc === 'number') es.handwritten_acc = Number(p.handwritten_acc.toFixed(4));
      if (p.feedback) w.entities['s3.feedback_toggle'].state.position = p.feedback;
      if (p.weights) w.entities['s3.knob_bank'].state.weights = [...p.weights];
      if (w.entities['s3.patchboard'].state.cords_connected < 8 && typeof p.printed_acc === 'number' && p.printed_acc >= 0.85) {
        w.entities['s3.patchboard'].state.unplug_retrained = true;
      }
      return ['s3.easel', 's3.feedback_toggle', 's3.knob_bank', 's3.patchboard'];
    },
  },
  's3.toggle_cord': {
    scene: 'S3',
    preconditions: (w, p = {}) => {
      const failed = [];
      const pb = w.entities['s3.patchboard'].state;
      const idx = p.cord_idx;
      if (typeof idx !== 'number' || idx < 0 || idx >= pb.cords.length) {
        failed.push('0 <= cord_idx < 8');
      } else if (pb.cords[idx].connected && pb.cords_connected <= 4 && !p.force) {
        failed.push('s3.patchboard.cords_connected > 4');
      }
      return failed;
    },
    effect: (w, p = {}) => {
      const pb = w.entities['s3.patchboard'].state;
      const cord = pb.cords[p.cord_idx];
      if (typeof p.connected === 'boolean') cord.connected = p.connected;
      else cord.connected = !cord.connected;
      if (typeof p.dest_jack === 'number') cord.dest_jack = p.dest_jack;
      pb.cords_connected = pb.cords.filter((c) => c.connected).length;
      w.entities['s3.patch_cords'].state.dangling_count = 8 - pb.cords_connected;
      return ['s3.patchboard', 's3.patch_cords'];
    },
  },
  's4.open_roster': {
    scene: 'S4',
    preconditions: () => [],
    effect: (w) => {
      w.entities['s4.program_booklet'].state.open = true;
      w.entities['s4.minsky_figure'].state.standing = true;
      w.entities['s4.minsky_figure'].state.challenged = true;
      return ['s4.program_booklet', 's4.minsky_figure'];
    },
  },
  's4.crumple_booklet': {
    scene: 'S4',
    preconditions: (w) => {
      const failed = [];
      if (!w.entities['s4.program_booklet'].state.open) failed.push('s4.program_booklet.open === true');
      return failed;
    },
    effect: (w) => {
      w.entities['s4.program_booklet'].state.absent_marked = true;
      w.entities['s4.program_booklet'].state.crumpled = true;
      w.entities['s4.minsky_figure'].state.standing = false;
      return ['s4.program_booklet', 's4.minsky_figure'];
    },
  },
  's5.set_weights': {
    scene: 'S5',
    preconditions: () => [],
    effect: (w, p = {}) => {
      const xb = w.entities['s5.xor_box'].state;
      if (p.mode) {
        xb.mode = p.mode;
        w.entities['s5.linear_graph_paper'].state.mode = p.mode;
      }
      if (p.beat) xb.beat = p.beat;
      if (typeof p.w1 === 'number') {
        xb.w1 = Number(p.w1.toFixed(2));
        w.entities['s5.knob_w1'].state.value = xb.w1;
      }
      if (typeof p.w2 === 'number') {
        xb.w2 = Number(p.w2.toFixed(2));
        w.entities['s5.knob_w2'].state.value = xb.w2;
      }
      if (typeof p.bias === 'number') {
        xb.bias = Number(p.bias.toFixed(2));
        w.entities['s5.knob_bias'].state.value = xb.bias;
      }
      if (p.and_passed) xb.and_passed = true;
      if (p.xor_auto_ran) xb.xor_auto_ran = true;
      if (typeof p.xor_manual_twists === 'number') xb.xor_manual_twists = p.xor_manual_twists;
      if (typeof p.manual_hidden_solved === 'boolean') xb.manual_hidden_solved = p.manual_hidden_solved;
      // Cross-scene causal propagation -> S9 unfiled 1969 two-spot card carries your real last weights!
      w.entities['s9.xor_card'].state.last_weights = {
        w1: xb.w1,
        w2: xb.w2,
        bias: xb.bias,
        mode: xb.mode,
      };
      return ['s5.xor_box', 's5.knob_w1', 's5.knob_w2', 's5.knob_bias', 's9.xor_card'];
    },
  },
  's5.test_layer2': {
    scene: 'S5',
    preconditions: (w) => {
      const failed = [];
      if (!w.entities['s5.layer2_switch'].state.cabled) failed.push('s5.layer2_switch.cabled === true');
      return failed;
    },
    effect: (w, p = {}) => {
      const l2 = w.entities['s5.layer2_switch'].state;
      l2.switch_on = true;
      l2.stalled_tested = true;
      l2.hidden_delta_norm = p.hidden_delta_norm ?? 0;
      w.entities['s5.xor_box'].state.beat = 's5.b03';
      w.entities['s5.xor_box'].state.mode = 'xor';
      w.entities['s5.funding_envelopes'].state.reallocated_to_symbolic_ai = true;
      w.entities['s5.funding_envelopes'].location = 's5.symbolic_ai_tray';
      return ['s5.layer2_switch', 's5.funding_envelopes'];
    },
  },
  's6.type_rule': {
    scene: 'S6',
    preconditions: (w, p = {}) => {
      const failed = [];
      if (!p.rule_key) failed.push('rule_key != null');
      else if (w.entities['s6.typewriter'].state.rules_typed.includes(p.rule_key)) {
        failed.push(`!s6.typewriter.rules_typed.includes(${p.rule_key})`);
      }
      return failed;
    },
    effect: (w, p = {}) => {
      const tw = w.entities['s6.typewriter'].state;
      tw.rules_typed.push(p.rule_key);
      tw.exceptions_count += p.counters_added ?? 3;
      const changed = ['s6.typewriter'];
      if (p.rule_key === 'tilt') {
        w.entities['s6.coffee_cup'].state.upright = false;
        w.entities['s6.coffee_cup'].state.spilled = true;
        changed.push('s6.coffee_cup');
      }
      return changed;
    },
  },
  's7.close_item': {
    scene: 'S7',
    preconditions: (w, p = {}) => {
      const failed = [];
      if (!['tobermory', 'binder', 'lamp'].includes(p.item)) failed.push('item in {tobermory, binder, lamp}');
      return failed;
    },
    effect: (w, p = {}) => {
      if (p.item === 'tobermory') {
        w.entities['s7.tobermory_unit'].state.power = 'off';
        return ['s7.tobermory_unit'];
      }
      if (p.item === 'binder') {
        w.entities['s7.rat_maze_binder'].state.open = false;
        return ['s7.rat_maze_binder'];
      }
      w.entities['s7.desk_lamp'].state.power = 'off';
      return ['s7.desk_lamp'];
    },
  },
  's9.pick_xor_card': {
    scene: 'S9',
    preconditions: () => [],
    effect: (w) => {
      w.entities['s9.xor_card'].state.carried_by_player = true;
      w.entities['s9.xor_card'].location = 'player.hand';
      return ['s9.xor_card'];
    },
  },
  's9.open_chapter2_door': {
    scene: 'S9',
    preconditions: (w) => {
      const failed = [];
      if (w.entities['s9.xor_card'].location !== 'player.hand') {
        failed.push("s9.xor_card.location === 'player.hand'");
      }
      return failed;
    },
    effect: (w) => {
      w.entities['s9.chapter2_door'].state.open = true;
      w.entities['s9.chapter2_door'].state.hinge_angle_rad = -1.15;
      return ['s9.chapter2_door'];
    },
  },
};

export class ChapterWorldModel {
  constructor({ seed = 19580707 } = {}) {
    this.seed = seed;
    this.entities = createInitialEntities();
    this.causal_history = [];
    this.blocked_history = [];
    this.scene_snapshots = {};
  }

  getEntity(id) {
    return this.entities[id] || null;
  }

  getSceneEntities(sceneId) {
    return Object.values(this.entities).filter((e) => e.scene === sceneId);
  }

  setCardsFiledCount(count) {
    this.entities['archive.card_box'].state.cards_filed = count;
  }

  saveSceneSnapshot(sceneId, data) {
    this.scene_snapshots[sceneId] = data;
  }

  getSceneSnapshot(sceneId) {
    return this.scene_snapshots[sceneId] || null;
  }

  dispatch(actionId, payload = {}) {
    const rule = CAUSAL_RULES[actionId];
    if (!rule) {
      return { ok: false, action: actionId, failed_preconditions: ['known_action'], reason: `Unknown causal action: ${actionId}` };
    }
    const failed = rule.preconditions(this, payload);
    if (failed.length > 0) {
      const blocked = {
        step: this.causal_history.length + this.blocked_history.length + 1,
        action: actionId,
        scene: rule.scene,
        failed_preconditions: failed,
      };
      this.blocked_history.push(blocked);
      return {
        ok: false,
        action: actionId,
        failed_preconditions: failed,
        reason: `Precondition not met: ${failed.join(', ')}`,
      };
    }

    const changed_entities = rule.effect(this, payload);
    const inv = this.verifyInvariants();
    const record = {
      step: this.causal_history.length + 1,
      action: actionId,
      scene: rule.scene,
      changed_entities,
      invariants_ok: inv.ok,
    };
    this.causal_history.push(record);
    return {
      ok: true,
      action: actionId,
      changed_entities,
      invariants_ok: inv.ok,
    };
  }

  verifyInvariants() {
    const violations = [];
    const e = this.entities;

    // INV-1: Next-day newspapers only delivered after IBM 704 convergence
    if (e['s1.nyt_clipping'].state.delivered && !e['s1.ibm704_console'].state.converged) {
      violations.push('INV-1: s1.nyt_clipping delivered before s1.ibm704_console converged');
    }
    // INV-2: New Yorker only on table after Rosenblatt limits question
    if (e['s2.new_yorker_issue'].state.on_table && !e['s2.reporter_notebook'].state.limits_asked) {
      violations.push('INV-2: s2.new_yorker_issue on table before limits_asked');
    }
    // INV-3: S3 cord count matches actual active sockets (4..8)
    const activeCords = e['s3.patchboard'].state.cords.filter((c) => c.connected).length;
    if (e['s3.patchboard'].state.cords_connected !== activeCords || activeCords < 4 || activeCords > 8) {
      violations.push(`INV-3: s3.patchboard cords_connected (${e['s3.patchboard'].state.cords_connected}) != active (${activeCords})`);
    }
    // INV-4: S4 crumpled booklet implies roster was opened
    if (e['s4.program_booklet'].state.crumpled && !e['s4.program_booklet'].state.open) {
      violations.push('INV-4: s4.program_booklet crumpled without opening roster');
    }
    // INV-5: S5 funding reallocation requires stalled Layer-2 with hidden_delta_norm === 0
    if (
      e['s5.funding_envelopes'].state.reallocated_to_symbolic_ai &&
      (!e['s5.layer2_switch'].state.stalled_tested || e['s5.layer2_switch'].state.hidden_delta_norm !== 0)
    ) {
      violations.push('INV-5: s5.funding_envelopes reallocated without verified Δw_hidden === 0 stall');
    }
    // INV-6: S6 mug spilled implies 'tilt' rule was typed
    if (e['s6.coffee_cup'].state.spilled && !e['s6.typewriter'].state.rules_typed.includes('tilt')) {
      violations.push('INV-6: s6.coffee_cup spilled without typing tilt rule');
    }
    // INV-7: S9 Chapter 2 door open implies player holds 1969 two-spot XOR card
    if (e['s9.chapter2_door'].state.open && e['s9.xor_card'].location !== 'player.hand') {
      violations.push('INV-7: s9.chapter2_door opened without xor_card in player.hand');
    }
    // INV-8: Cross-scene causal continuity — S9 unfiled card reflects S5's exact last (w1, w2, bias)
    const xb = e['s5.xor_box'].state;
    const lw = e['s9.xor_card'].state.last_weights;
    if (lw.w1 !== xb.w1 || lw.w2 !== xb.w2 || lw.bias !== xb.bias) {
      violations.push('INV-8: s9.xor_card last_weights out of sync with s5.xor_box');
    }

    return { ok: violations.length === 0, checked_count: 8, violations };
  }

  exportSnapshot() {
    const inv = this.verifyInvariants();
    return {
      seed: this.seed,
      entity_count: Object.keys(this.entities).length,
      causal_transitions: this.causal_history.length,
      blocked_attempts: this.blocked_history.length,
      invariants: inv,
      entities: JSON.parse(JSON.stringify(this.entities)),
      recent_history: this.causal_history.slice(-12),
    };
  }
}
