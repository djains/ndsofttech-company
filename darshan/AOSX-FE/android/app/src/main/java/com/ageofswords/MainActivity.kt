package com.ageofswords
 
import android.os.Bundle

import android.view.View

import com.facebook.react.ReactActivity

import com.facebook.react.ReactActivityDelegate

import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled

import com.facebook.react.defaults.DefaultReactActivityDelegate
 
class MainActivity : ReactActivity() {
 
  override fun getMainComponentName(): String = "AgeOfSwords"
 
  override fun createReactActivityDelegate(): ReactActivityDelegate =

      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
 
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableImmersiveMode()
    setupSystemUiVisibilityListener()
  }
 
  private fun enableImmersiveMode() {
    window.decorView.systemUiVisibility =
      (View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        or View.SYSTEM_UI_FLAG_FULLSCREEN
        or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN)
  }
 
  private fun setupSystemUiVisibilityListener() {
    window.decorView.setOnSystemUiVisibilityChangeListener { visibility ->
      if (visibility and View.SYSTEM_UI_FLAG_FULLSCREEN == 0) {
        enableImmersiveMode()
      }
    }
  }
 
  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) {
      enableImmersiveMode()
    }
  }
 
  override fun onResume() {
    super.onResume()
    enableImmersiveMode()
  }
}
