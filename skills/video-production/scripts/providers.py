"""Explicit execution routes. Documentation availability is not an API integration."""

ROUTES = {
    'higgsfield': {'execution': 'cli', 'status': 'existing_integration',
                  'docs': 'https://higgsfield.ai/blog/higgsfield-api'},
    'seedance_official': {'execution': None, 'status': 'evaluated_not_connected',
                         'docs': 'https://docs.byteplus.com/en/docs/modelark/video-generation-tutorial?redirect=1'},
    'kling_official': {'execution': None, 'status': 'evaluated_not_connected',
                      'docs': 'https://kling.ai/dev/api'},
    'vidu_official': {'execution': None, 'status': 'evaluated_not_connected',
                     'docs': 'https://platform.vidu.com/docs/pricing'},
}

def require(spec):
    name = spec.get('provider', 'higgsfield')
    if name not in ROUTES or ROUTES[name]['execution'] is None:
        raise ValueError(f'Provider {name!r} is not connected; no fallback or paid submission. '
                         'Use reviewed local media or complete this provider integration first.')
    return name
