import 'package:flutter/widgets.dart';
import 'package:google_sign_in_web/web_only.dart';

/// Google renders this button itself; web sign-in does not allow a custom one.
Widget googleButton() => renderButton(
      configuration: GSIButtonConfiguration(
        size: GSIButtonSize.large,
        text: GSIButtonText.continueWith,
      ),
    );
