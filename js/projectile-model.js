/**
 * Projectile Motion Physics Model (SI Units)
 * Pure JavaScript module without DOM dependencies, reusable in Web and AR renderers.
 * 
 * Equations:
 *   vx = v0 * cos(theta)
 *   vy = v0 * sin(theta)
 *   x(t) = vx * t
 *   y(t) = h + vy * t - 0.5 * g * t^2
 *   Landing time (at y=0): t_land = (vy + sqrt(vy^2 + 2*g*h)) / g
 *   Range: vx * t_land
 *   Peak Height Above Ground: h + vy^2 / (2*g) for theta in [0, 90] deg
 */
(function (global) {
  'use strict';

  var DEFAULT_GRAVITY = 9.81;

  /**
   * Validates projectile input parameters.
   * @param {Object} params
   * @param {number} params.speed - Initial launch speed in m/s (>= 0)
   * @param {number} params.angleDeg - Launch angle in degrees (0 to 90)
   * @param {number} params.height - Initial launch height above ground in meters (>= 0)
   * @param {number} [params.gravity] - Gravitational acceleration in m/s^2 (> 0)
   * @returns {{ valid: boolean, error?: string }}
   */
  function validateParams(params) {
    if (!params || typeof params !== 'object') {
      return { valid: false, error: 'Please provide valid launch parameters.' };
    }

    var speed = Number(params.speed);
    var angleDeg = Number(params.angleDeg);
    var height = Number(params.height);
    var gravity = params.gravity !== undefined ? Number(params.gravity) : DEFAULT_GRAVITY;

    if (!Number.isFinite(speed) || speed < 0) {
      return { valid: false, error: 'Launch Speed must be 0 m/s or greater.' };
    }
    if (speed > 500) {
      return { valid: false, error: 'Launch Speed must be 500 m/s or less.' };
    }

    if (!Number.isFinite(angleDeg) || angleDeg < 0 || angleDeg > 90) {
      return { valid: false, error: 'Launch Angle must be between 0° and 90°.' };
    }

    if (!Number.isFinite(height) || height < 0) {
      return { valid: false, error: 'Launch Height must be 0 m or greater.' };
    }
    if (height > 500) {
      return { valid: false, error: 'Launch Height must be 500 m or less.' };
    }

    if (!Number.isFinite(gravity) || gravity <= 0) {
      return { valid: false, error: 'Gravity must be greater than 0 m/s².' };
    }

    return { valid: true };
  }

  /**
   * Computes the complete projectile motion trajectory and results.
   * Uses SI units: meters (m), seconds (s), m/s, m/s^2, degrees.
   * 
   * @param {Object} params
   * @param {number} params.speed - Initial speed v0 (m/s)
   * @param {number} params.angleDeg - Angle theta (deg)
   * @param {number} params.height - Initial height h (m)
   * @param {number} [params.gravity=9.81] - Gravity g (m/s^2)
   * @returns {Object} Trajectory calculation results and position functions
   */
  function computeTrajectory(params) {
    var validation = validateParams(params);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    var speed = Number(params.speed);
    var angleDeg = Number(params.angleDeg);
    var height = Number(params.height);
    var gravity = params.gravity !== undefined ? Number(params.gravity) : DEFAULT_GRAVITY;

    var angleRad = (angleDeg * Math.PI) / 180;
    var vx = angleDeg === 90 ? 0 : speed * Math.cos(angleRad);
    var vy = speed * Math.sin(angleRad);

    // Peak height above ground: h + vy^2 / (2 * g) for angles from 0° to 90°
    // Note: for horizontal launch (angle 0°) or speed 0, vy = 0 -> peakHeight = h
    var peakHeight = height + (vy * vy) / (2 * gravity);
    var timeToPeak = vy > 0 ? (vy / gravity) : 0;

    // Landing time at ground level y = 0:
    // Solve y(t) = h + vy*t - 0.5*g*t^2 = 0
    // 0.5*g*t^2 - vy*t - h = 0
    // Discriminant: D = vy^2 + 2*g*h
    var discriminant = (vy * vy) + (2 * gravity * height);
    var flightTime = 0;

    if (height === 0 && (speed === 0 || vy === 0)) {
      // Zero-duration launch at ground level (v0=0 or horizontal launch from ground)
      flightTime = 0;
    } else if (discriminant >= 0) {
      flightTime = (vy + Math.sqrt(discriminant)) / gravity;
      if (flightTime < 0) flightTime = 0;
    }

    // Horizontal range from launch point: x = vx * t_land
    var range = vx * flightTime;

    /**
     * Samples the projectile state at elapsed time t (seconds).
     * @param {number} t - Time in seconds
     * @returns {{ t: number, x: number, y: number, vx: number, vy: number, speed: number }}
     */
    function getPositionAtTime(t) {
      var clampedT = Math.max(0, Math.min(t, flightTime));
      var x = vx * clampedT;
      var y = clampedT === flightTime ? 0 : Math.max(0, height + (vy * clampedT) - (0.5 * gravity * clampedT * clampedT));
      var currentVx = vx;
      var currentVy = vy - (gravity * clampedT);
      var currentSpeed = Math.sqrt(currentVx * currentVx + currentVy * currentVy);

      return {
        t: clampedT,
        x: x,
        y: y,
        vx: currentVx,
        vy: currentVy,
        speed: currentSpeed
      };
    }

    /**
     * Generates evenly spaced samples along the entire flight path.
     * @param {number} [count=80] - Number of samples
     * @returns {Array<{ t: number, x: number, y: number, vx: number, vy: number, speed: number }>}
     */
    function samplePath(count) {
      var numSteps = Math.max(10, count || 80);
      if (flightTime === 0) {
        return [{ t: 0, x: 0, y: height, vx: vx, vy: vy, speed: speed }];
      }
      var points = [];
      for (var i = 0; i <= numSteps; i++) {
        var t = (i / numSteps) * flightTime;
        points.push(getPositionAtTime(t));
      }
      return points;
    }

    return {
      inputs: {
        speed: speed,
        angleDeg: angleDeg,
        angleRad: angleRad,
        height: height,
        gravity: gravity
      },
      vx: vx,
      vy: vy,
      flightTime: flightTime,
      peakHeight: peakHeight,
      timeToPeak: timeToPeak,
      range: range,
      getPositionAtTime: getPositionAtTime,
      samplePath: samplePath
    };
  }

  var ProjectilePhysics = {
    DEFAULT_GRAVITY: DEFAULT_GRAVITY,
    validateParams: validateParams,
    computeTrajectory: computeTrajectory
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProjectilePhysics;
  }
  global.ProjectilePhysics = ProjectilePhysics;

})(typeof window !== 'undefined' ? window : globalThis);
