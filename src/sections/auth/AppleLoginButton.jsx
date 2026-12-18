import { Button } from '@mui/material';
import AppleIcon from '@mui/icons-material/Apple';
import useAuth from 'src/hooks/useAuth';
import useLocales from 'src/hooks/useLocales';

export default function AppleLoginButton() {
    const { loginWithApple } = useAuth();
    const { translate } = useLocales();

    const handleAppleLogin = async () => {
        await loginWithApple();
    };

    return (
        <Button
            fullWidth
            variant="outlined"
            sx={{
                maxWidth: 300,
                mx: 'auto', // Centers the button
                borderRadius: '50px', // Full border radius
                color: 'text.primary',
                borderColor: 'text.primary',
                '&:hover': {
                  backgroundColor: 'text.primary',
                  color: 'background.paper',
                  borderColor: 'text.primary',
                },
              }}
            startIcon={<AppleIcon />}
            onClick={handleAppleLogin}
        >
            {translate('auth.continueWithApple')}
        </Button>
    );
}